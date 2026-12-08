import { ShowLottie } from '@/components';
import { Layout } from '@/containers';

const NotFound = () => {
  return (
    <Layout className="grid h-screen place-items-center">
      <div className="w-full max-w-xl text-center">
        <ShowLottie path="/lotties/404.json" className="mx-auto" />

        <p className="mt-5 text-3xl capitalize md:text-4xl text-dark-2">
          page not found
        </p>

        {/* A plain link on purpose: from this page Next's client navigation
            changes the URL to "/" but keeps rendering the 404. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a
          href="/"
          className="mx-auto mt-20 block w-fit cursor-pointer rounded border-2 border-accent p-4 px-6 font-mono text-sm capitalize text-accent duration-150 hover:bg-accent-light focus:bg-accent-light focus:outline-none"
        >
          go home
        </a>
      </div>
    </Layout>
  );
};

export default NotFound;
