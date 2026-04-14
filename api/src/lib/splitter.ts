import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";

const semanticSplitter = new RecursiveCharacterTextSplitter({
  chunkSize: 25,
  separators: [" "],
  chunkOverlap: 12,
});

export function splitTextIntoWords(text: string): string[] {
  return text.split(/\s/);
}

export async function splitTextIntoSemantics(text: string): Promise<string[]> {
  if (text.split(/\s/).length === 1) return [];
  const documents = await semanticSplitter.createDocuments([text]);
  return documents.map((chunk) => chunk.pageContent);
}
