import PolicyPage from "@/components/PolicyPage";

export default function TermsPage() {
  return (
    <PolicyPage
      title="Terms of Service"
      intro="The rules for using this website, and how project work with us is agreed."
      updated="2 January 2027"
      sections={[
        { heading: "About these terms", text: ["These terms cover your use of www.pixalbotic.com, run by Pixalbotics. If you do not agree with them, please do not use the site."] },
        {
          heading: "Project work has its own agreement",
          text: ["Nothing on this website is a binding offer. Scope, price, payment, timing, ownership of code, confidentiality and support for a project are agreed in writing before work starts. If that agreement and this page say different things, the agreement applies."],
        },
        {
          heading: "Articles and research",
          text: ["Our articles, research and sample reports are general information. They are not legal, financial or security advice for your situation. We check what we publish, but we cannot promise that everything is complete or still current. Tell us if you find a mistake."],
        },
        {
          heading: "Using the site fairly",
          text: ["Please do not:"],
          list: [
            "try to break into the site, overload it or get around its protection;",
            "send false enquiries, spam or harmful files;",
            "use our research or guides to test systems you do not own or have permission to test;",
            "pretend to be us or copy the site to mislead people.",
          ],
        },
        {
          heading: "Our content",
          text: ["The text, design and logo on this site belong to Pixalbotics or are used with permission. You may link to our pages and quote short parts with a link to the source. Names and logos of other companies belong to their owners and do not mean that they endorse us."],
        },
        { heading: "Bookings", text: ["A consultation call is free. If you cannot attend, please cancel or move it with the link in your booking email."] },
        { heading: "Links to other sites", text: ["We link to other websites because they are useful. We do not control them and are not responsible for what they publish."] },
        {
          heading: "Responsibility",
          text: ["We try to keep the site available and correct, but we do not promise it will never fail. As far as the law allows, we are not responsible for losses caused by relying on free content on this website. Nothing here limits responsibility that cannot be limited by law, or your rights as a consumer."],
        },
        { heading: "Changes", text: ["We may update these terms. The date at the top shows the latest version."] },
      ]}
    />
  );
}
