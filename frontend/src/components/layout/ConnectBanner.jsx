import { Link } from 'react-router';

export default function ConnectBanner() {
  return (
    <section className="bg-brand px-4 py-14 text-center text-white">
      <p className="text-sm font-medium tracking-wide uppercase opacity-90">Connect with us</p>
      <h2 className="mt-2 text-2xl font-semibold sm:text-3xl">Begin the Transformation of life with Spiritual Connect</h2>
      <p className="mx-auto mt-4 max-w-3xl text-sm leading-6 opacity-90">
        The journey to divinee connection and self-discovery begins here. Whether you’re seeking protection from planetary doshas,
        chakra healing, Vastu corrections, or simply wish to deepen your spiritual practice, Divinee Asstitva is here to guide you every step of the way.
      </p>
      <p className="mt-5 text-2xl font-semibold">ॐ नमः शिवाय</p>
      <p className="mt-2 text-sm opacity-90">Let the Divinee Energy of MAHADEV illuminate your path.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link to="/shop" className="rounded-full bg-white px-6 py-2 text-sm font-semibold text-brand hover:bg-brand-light">Explore Our Products</Link>
        <Link to="/contact-us" className="btn-primary px-6">Contact Us</Link>
      </div>
    </section>
  );
}
