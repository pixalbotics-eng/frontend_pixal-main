import CountryLandingPage, { countryMetadata } from "@/components/CountryLandingPage";

const PATH = "/software-development-company-dubai-uae";

export const metadata = countryMetadata(PATH);

export default function Page() {
  return <CountryLandingPage path={PATH} />;
}
