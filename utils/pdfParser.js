// Client-side PDF text extraction using pdfjs-dist (already installed)

/**
 * Extracts all text content from a PDF File object.
 * @param {File} file - The PDF file selected by the user
 * @returns {Promise<string>} - Concatenated text from all pages
 */
export async function extractTextFromPDF(file) {
    // Dynamically import pdfjs-dist to avoid SSR issues in Next.js
    const pdfjsLib = await import("pdfjs-dist/legacy/build/pdf");

    // Set the worker source — use the CDN to avoid bundling issues in Next.js
    pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

    // Convert File to ArrayBuffer
    const arrayBuffer = await file.arrayBuffer();

    // Load the PDF document
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

    const numPages = pdf.numPages;
    const pageTexts = [];

    for (let pageNum = 1; pageNum <= numPages; pageNum++) {
        const page = await pdf.getPage(pageNum);
        const textContent = await page.getTextContent();

        // Join items, preserving some line structure
        const pageText = textContent.items
            .map((item) => ("str" in item ? item.str : ""))
            .join(" ");

        pageTexts.push(pageText);
    }

    return pageTexts.join("\n");
}
