import pubPhoto from "@/assets/matthias_kneipe.jpg.asset.json";
import selfiePhoto from "@/assets/matthias_selfie.jpg.asset.json";
import storyRing from "@/assets/story-ring.jpg";

const PHOTOS = {
  ring: { src: storyRing, caption: "Sie hat Ja gesagt", tape: "-rotate-[2deg]" },
  pub: { src: pubPhoto.url, caption: "Matthias in seinem Element", tape: "rotate-[1.5deg]" },
  selfie: { src: selfiePhoto.url, caption: "Ganz der Romantiker", tape: "-rotate-[1.2deg]" },
};

function Polaroid({ photo, className }: { photo: typeof PHOTOS.ring; className: string }) {
  return (
    <figure className={`relative flex flex-col rounded-[1.5px] bg-[var(--polaroid-paper)] p-[8px] pb-0 ring-1 ring-taupe/45 shadow-[var(--polaroid-shadow)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${className}`}>
      <span aria-hidden className="pointer-events-none absolute inset-0 z-10 opacity-15 mix-blend-multiply [background-image:var(--paper-noise)]" />
      <span aria-hidden className={`pointer-events-none absolute -top-[7px] left-1/2 z-20 h-[14px] w-[50px] -translate-x-1/2 bg-[var(--polaroid-tape)] shadow-[var(--polaroid-tape-shadow)] backdrop-blur-[1px] ${photo.tape}`}
        style={{ clipPath: "polygon(2% 0%, 98% 0%, 100% 22%, 97% 48%, 100% 74%, 98% 100%, 2% 100%, 0% 75%, 3% 49%, 0% 23%)" }} />
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-[var(--polaroid-emulsion)] after:pointer-events-none after:absolute after:inset-0 after:shadow-[var(--polaroid-edge)]">
        <img src={photo.src} alt={photo.caption} width={768} height={960} loading="eager" fetchPriority="high" className="h-full w-full object-cover" />
      </div>
      <div className="flex min-h-[46px] items-center justify-center px-1.5 py-2 text-center">
        <figcaption className="font-serif text-[13.5px] italic leading-[1.16] text-ink/80 sm:text-[14.5px]">{photo.caption}</figcaption>
      </div>
    </figure>
  );
}

export function PolaroidTriptych() {
  return (
    <div aria-label="Unsere Geschichte" className="polaroid-triptych mt-14 flex w-full flex-col items-center sm:flex-row sm:items-start sm:justify-center sm:gap-5">
      <style>{`
        .polaroid-triptych {
          --polaroid-paper: #fbf9f4;
          --polaroid-emulsion: #efeae1;
          --polaroid-tape: rgb(242 236 226 / 0.76);
          --polaroid-shadow: 0 14px 30px -12px rgb(20 30 45 / 0.26), 0 3px 7px -2px rgb(20 30 45 / 0.1);
          --polaroid-tape-shadow: 0 1px 2px rgb(20 30 45 / 0.08);
          --polaroid-edge: inset 0 0 0 1px rgb(20 30 45 / 0.08);
        }
      `}</style>
      <Polaroid photo={PHOTOS.ring} className="z-20 w-[min(58vw,218px)] -rotate-[1.2deg] sm:order-2 sm:w-[31%]" />
      <div className="-mt-2 flex w-full max-w-[348px] items-start justify-center gap-3.5 sm:contents">
        <Polaroid photo={PHOTOS.pub} className="z-10 w-[calc((100%-0.875rem)/2)] rotate-[2deg] sm:order-1 sm:mt-5 sm:w-[31%]" />
        <Polaroid photo={PHOTOS.selfie} className="z-10 w-[calc((100%-0.875rem)/2)] -rotate-[2deg] sm:order-3 sm:mt-5 sm:w-[31%]" />
      </div>
    </div>
  );
}