import { MdPictureAsPdf } from "react-icons/md";

const WinPrint = () => {

    const print = () => {
        // A4 page usable height = 297mm - 2×10mm margins = 277mm ≈ 1047px at 96dpi
        // We check if the resume content overflows that height and zoom it down so it
        // prints on exactly ONE page. If the user has added so much content that
        // it genuinely needs 2 pages (content > ~2× A4 height), we let the browser
        // paginate naturally.
        const PAGE_MARGIN_MM = 10; // matches @page margin: 10mm
        const MM_TO_PX = 3.7795275591; // 1mm = 3.7795... px at 96dpi
        const A4_USABLE_HEIGHT_PX = Math.floor((297 - 2 * PAGE_MARGIN_MM) * MM_TO_PX); // ≈ 1047px

        const preview = document.querySelector(".preview");

        if (preview) {
            const contentHeight = preview.scrollHeight;

            let zoom = 1;
            if (contentHeight > A4_USABLE_HEIGHT_PX) {
                zoom = A4_USABLE_HEIGHT_PX / contentHeight;

                // If content is truly 2+ pages worth (zoom < 0.5), stop trying to squeeze
                // it and let the browser render 2 pages naturally.
                if (zoom < 0.5) {
                    zoom = 1;
                }
            }

            // Inject the CSS variable on <html> so it cascades down to .preview
            document.documentElement.style.setProperty("--print-zoom", zoom);
        }

        window.print();

        // Clean up after the print dialog closes
        setTimeout(() => {
            document.documentElement.style.removeProperty("--print-zoom");
        }, 2000);
    };

    return (
        <button
            aria-label="Download Resume"
            className="exclude-print fixed bottom-5 right-10 font-bold rounded-full bg-white text-zinc-800 shadow-lg border-2 border-white"
            onClick={print}
        >
            <MdPictureAsPdf className="w-10 h-10" title="Download Resume" />
        </button>
    );
};

export default WinPrint;
