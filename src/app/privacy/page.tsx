import React from "react";

export const metadata = {
    title: "Privacy | Itty Bitty Link",
};

export default function PrivacyPage() {
    return (
        <main>
            <div className="container px-8 md:px-0 md:mx-auto py-10 max-w-3xl">
                <h2 className="text-2xl font-bold text-slate-700 mb-6">Privacy</h2>

                <div className="bg-white border border-gray-200 drop-shadow rounded-lg p-6 space-y-6 text-slate-600">
                    <section className="space-y-2">
                        <h3 className="font-semibold text-slate-700">Who we are</h3>
                        <p>Itty Bitty Link is run by Tom Kiernan. For any question about your data, contact us via <a className="font-semibold text-darkgreen-500" href="https://tomkiernan.co.uk">tomkiernan.co.uk</a>.</p>
                    </section>

                    <section className="space-y-2">
                        <h3 className="font-semibold text-slate-700">What we collect</h3>
                        <ul className="list-disc pl-5 space-y-2">
                            <li><span className="font-semibold">Your account:</span> your name and email address, and a hashed password. If you sign in with Google, we store the name and email from your Google profile.</li>
                            <li><span className="font-semibold">Your links:</span> the destination URL, title and short code of each link you create.</li>
                            <li><span className="font-semibold">Visits to your short links:</span> the time of the visit, the approximate location (country, region and city), the website the visitor came from (domain only), and their device, browser and operating system.</li>
                            <li><span className="font-semibold">A daily visitor code:</span> a keyed hash of the visitor&apos;s IP address and browser. It changes every day and can&apos;t be reversed to an IP address, but it lets us count unique visitors. We don&apos;t store IP addresses.</li>
                        </ul>
                    </section>

                    <section className="space-y-2">
                        <h3 className="font-semibold text-slate-700">Why we use it</h3>
                        <p>To run the service and to show you how your links are being used (our legitimate interests), and to keep your account working (performing our agreement with you).</p>
                    </section>

                    <section className="space-y-2">
                        <h3 className="font-semibold text-slate-700">How long we keep it</h3>
                        <p>Visit records are deleted after 12 months. Your account and links are kept until you delete them.</p>
                    </section>

                    <section className="space-y-2">
                        <h3 className="font-semibold text-slate-700">Who we share it with</h3>
                        <p>Vercel hosts the site, Neon stores the database, and Google handles sign-in if you choose it. These providers may process data outside the UK and EEA.</p>
                    </section>

                    <section className="space-y-2">
                        <h3 className="font-semibold text-slate-700">Cookies</h3>
                        <p>We use one essential cookie to keep you signed in. We don&apos;t use analytics or advertising cookies.</p>
                    </section>

                    <section className="space-y-2">
                        <h3 className="font-semibold text-slate-700">Your rights</h3>
                        <p>You can ask to see, correct or delete your data, and object to how it is used. If you aren&apos;t satisfied with our response, you can complain to the Information Commissioner&apos;s Office at <a className="font-semibold text-darkgreen-500" href="https://ico.org.uk">ico.org.uk</a>.</p>
                    </section>
                </div>
            </div>
        </main>
    );
}
