import PolicyPage from "@/components/PolicyPage";

export default function PrivacyPage() {
  return (
    <PolicyPage
      title="Privacy Policy"
      intro="What information this website collects, why we use it, and the choices you have."
      updated="2 January 2027"
      sections={[
        {
          heading: "Who we are",
          text: ["Pixalbotics is a software company with its head office in Byfleet, England, and a second office in Lahore, Pakistan. We decide how the information described here is used. You can reach us at info@pixalbotic.com."],
        },
        {
          heading: "Information you give us",
          list: [
            "Contact form: your name, email, phone number, subject and message.",
            "Booking a call: your name, email, chosen time, and your phone number and notes if you add them.",
            "HRMS early access: your name, work email, company, company size and what you need.",
            "Reviews: your name, email and the review you write.",
            "Chat and email: whatever you choose to write to us.",
          ],
        },
        {
          heading: "Information collected when you visit",
          text: ["We collect this to keep the site working and safe, and to see which pages help people."],
          list: [
            "Pages viewed, buttons clicked, time on a page, the page that sent you here, your language and time zone.",
            "A recording of how a page was used, such as scrolling and mouse movement. What you type into form fields is hidden in these recordings.",
            "Technical data that comes with any web request, such as your IP address and browser type.",
            "Analytics data through Google Analytics and Google Tag Manager, which can set cookies, and through Vercel Analytics.",
          ],
        },
        {
          heading: "Why we use it",
          list: [
            "To answer you, hold a call you booked and prepare an offer you asked for. This is a step you requested before a contract.",
            "To run, protect and improve the website. This is our legitimate interest.",
            "To meet legal duties, such as keeping business records.",
          ],
          text: ["We do not sell your information."],
        },
        {
          heading: "Who else handles it",
          text: ["We use other companies to run the site and our work: Vercel and Render for hosting, Google for analytics, calendar and email, and the provider of our chat widget. They process information for us. Our team members in the United Kingdom and Pakistan can also see enquiries. Some of these companies store information outside your country, including in the United States."],
        },
        {
          heading: "How long we keep it",
          text: ["We keep enquiries and bookings for as long as we need them to deal with your request and any work that follows, and after that only where the law or a dispute requires it. You can ask us to delete your information sooner."],
        },
        {
          heading: "Your choices and rights",
          text: ["Depending on where you live, you can ask for a copy of your information, ask us to correct or delete it, object to how we use it, or withdraw consent you gave. Email info@pixalbotic.com and we will answer. You can block cookies in your browser and the site will still work."],
        },
        {
          heading: "Complaints",
          text: ["Please write to us first so we can put it right. In the United Kingdom you can also complain to the Information Commissioner's Office at ico.org.uk. In other countries you can contact your local data protection authority."],
        },
        {
          heading: "Client projects",
          text: ["This policy covers this website and enquiries. When we build or test software for a client, the contract with that client sets how information in the project is handled."],
        },
        { heading: "Changes", text: ["If we change this policy, we will update this page and the date at the top."] },
      ]}
    />
  );
}
