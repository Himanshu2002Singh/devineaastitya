import { HERO } from '../../data/home.js';

// The shop's banner photo, shown whole on wide screens; phones get the portrait shot, framed on the people.
export default function HeroBanner() {
  const { desktop, mobile, alt } = HERO;
  return (
    <section className="mx-auto max-w-7xl px-4 pt-4">
      <picture>
        <source media="(max-width: 639px)" srcSet={mobile.src} width={mobile.width} height={mobile.height} />
        <img
          src={desktop.src}
          width={desktop.width}
          height={desktop.height}
          alt={alt}
          fetchPriority="high"
          className="aspect-[3/4] w-full rounded-lg object-cover object-[50%_70%] sm:aspect-[2560/1124] sm:object-center"
        />
      </picture>
    </section>
  );
}
