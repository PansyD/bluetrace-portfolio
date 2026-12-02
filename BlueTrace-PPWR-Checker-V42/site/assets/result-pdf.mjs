import {
  PDFDocument, PDFName, PDFString, PDFHexString, beginText, endText, rgb,
  setFontAndSize, setTextMatrix, setFillingRgbColor, showText
} from './pdf/pdf-lib.mjs';

const SIZE = [595.28, 841.89]; // A4, in PDF points
const margin = 43, bottom = 47, width = SIZE[0] - 2 * margin;
const ink = [.11,.15,.18], muted = [.28,.34,.39], blue = [.03,.33,.55], green = [.07,.38,.31];
const color = values => rgb(...values);
let assets;
function getAssets() {
  if (!assets) {
    async function load(name, type) {
      const response = await fetch(new URL('./pdf/' + name, import.meta.url));
      if (!response.ok) throw new Error('Could not load PDF resources');
      return response[type]();
    }
    assets = Promise.all([load('font-template.pdf','arrayBuffer'),load('font-metrics.json','json')])
      .catch(error => { assets = undefined; throw error; });
  }
  return assets;
}

export async function createResultPdf(content, template, metrics) {
  const doc = await PDFDocument.load(template);
  doc.setTitle(content.title);
  doc.setAuthor('BlueTrace');
  const fontKey = PDFName.of('ReportText');
  let page = doc.getPages()[0];
  const fontRef = page.node.normalizedEntries().Font.get(fontKey);
  const top = SIZE[1] - margin;
  let y = top;
  function ensure(height) {
    if (y - height >= bottom || y === top) return;
    page = doc.addPage(SIZE);
    page.node.setFontDictionary(fontKey,fontRef);
    y = top;
  }
  function glyph(char) {
    const result = metrics[char];
    if (!result) throw new Error('Missing report glyph ' + char);
    return result;
  }
  function measure(text,size) {
    return Array.from(text).reduce((n,c) => n + glyph(c)[1] * size / 1000, 0);
  }
  function paint(text,x,baseline,size,shade,link) {
    const encoded = Array.from(text,c => glyph(c)[0].toString(16).padStart(4,'0')).join('');
    page.pushOperators(beginText(),setFillingRgbColor(...shade),setFontAndSize(fontKey,size),
      setTextMatrix(1,0,0,1,x,baseline),showText(PDFHexString.of(encoded)),endText());
    if (link) {
      const right = x + measure(text,size);
      page.drawLine({start:{x,y:baseline-1.6},end:{x:right,y:baseline-1.6},thickness:.4,color:color(shade)});
      page.node.addAnnot(doc.context.register(doc.context.obj({
        Type:'Annot',Subtype:'Link',Rect:[x,baseline-2,right,baseline+size],Border:[0,0,0],
        A:{Type:'Action',S:'URI',URI:PDFString.of(link)}
      })));
    }
  }
  function lines(text, size, shade = ink, options = {}) {
    const {indent = 0, available = width-indent, link, leading = size*1.55} = options;
    const output = [];
    let value = '', used = 0;
    function flush() {
      if (value.trim()) output.push({text:value.trimEnd(),size,shade,indent,link,height:leading});
      value = ''; used = 0;
    }
    for (const paragraph of String(text).split(/\r?\n/)) {
      const tokens = paragraph.match(/\s+|[\p{Script=Latin}\p{N}][\p{Script=Latin}\p{N}’'._–-]*|[^\s]/gu) || [];
      for (const token of tokens) {
        const tokenWidth = measure(token,size);
        if (used+tokenWidth > available && value.trim()) flush();
        if (!value && !token.trim()) continue;
        if (tokenWidth > available) {
          for (const character of token) {
            const advance=measure(character,size);
            if (used+advance > available) flush();
            value+=character; used+=advance;
          }
        } else { value+=token; used+=tokenWidth; }
      }
      flush();
    }
    return output;
  }
  function block(rows, gap = 0, keepAfter = 0) {
    const height = rows.reduce((sum,row) => sum+row.height,0);
    if (height + keepAfter <= top-bottom) ensure(height + keepAfter);
    for (const row of rows) {
      ensure(row.height);
      paint(row.text,margin+row.indent,y-row.size,row.size,row.shade,row.link);
      y-=row.height;
    }
    y-=gap;
  }
  function rule() {
    page.drawLine({start:{x:margin,y},end:{x:SIZE[0]-margin,y},thickness:.5,color:rgb(.82,.86,.88)});
    y-=8;
  }

  block(lines(content.title,24),4);
  block(lines(content.summary,11,muted),12);
  if (content.context.length) {
    block(lines(content.contextTitle,15),4,28);
    for (const {label,value} of content.context) {
      block([...lines(label,9,muted),...lines(value,11)],4);
    }
    y-=7;
  }
  if (content.metrics.length) {
    const cell = (width-16)/3;
    ensure(52);
    const tints = [[.92,.95,.98],[.98,.95,.89],[.92,.96,.94]];
    content.metrics.forEach(({name,count},i) => {
      const x=margin+i*(cell+8);
      page.drawRectangle({x,y:y-48,width:cell,height:48,color:color(tints[i])});
      paint(String(count),x+10,y-21,16,ink);
      paint(name,x+10,y-38,9.5,muted);
    });
    y-=56;
    block(lines(content.countNote,9,muted),14);
  }
  function spaced(rows,gap) {
    if (rows.length) rows[rows.length-1].height+=gap;
    return rows;
  }
  let headings = content.sections.length ? spaced(lines(content.planTitle,20),8) : [];
  for (const section of content.sections) {
    const dated = section.kind === 'dates';
    const shade = dated ? blue : green;
    headings.push(...lines(section.heading,16,shade),...spaced(lines(section.note,10,muted),10));
    for (const stage of section.stages) {
      if (dated) headings.push(...spaced(lines(stage.title,14,blue),4));
      for (const item of stage.items) {
        const timing = [dated ? stage.title : '', item.when, item.group === 'check' ? content.checkLabel : ''].filter(Boolean).join(' · ');
        const rows = [
          ...headings,...lines(timing,9.5,muted),...lines(item.title,13),
          ...item.citations.flatMap(({ref,link}) => lines(ref,9,blue,{link})),
          ...lines(content.actionLabel,9,shade),...lines(item.action,11)
        ];
        headings = [];
        block(rows,5);
        rule();
      }
      y-=5;
    }
    y-=5;
  }
  const pages=doc.getPages();
  pages.forEach((p,i) => {
    page=p;
    const number=(i+1)+' / '+pages.length;
    paint(number,SIZE[0]-margin-measure(number,9),25,9,muted);
  });
  return doc.save();
}

export async function downloadResultPdf(content,lang) {
  const [template,metrics]=await getAssets();
  const bytes=await createResultPdf(content,template,metrics);
  const url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));
  const anchor=document.createElement('a');
  anchor.href=url;
  anchor.download=lang==='en'?'BlueTrace-PPWR-Task-List.pdf':'蓝迹-PPWR-任务清单.pdf';
  document.body.append(anchor);
  try { anchor.click(); }
  finally { anchor.remove(); setTimeout(()=>URL.revokeObjectURL(url),60000); }
}
