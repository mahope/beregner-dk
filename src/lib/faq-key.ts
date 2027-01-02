/** The question without its year, so an open answer stays open when the year selector changes the copy. */
export function faqKey(items: Array<{ question: string }>, index: number): string {
  const key = (i: number) => items[i].question.replace(/\b20\d\d\b/g, "");
  const same = items.slice(0, index).filter((_, i) => key(i) === key(index)).length;
  return `${key(index)}#${same}`;
}
