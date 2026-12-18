import CountryLandingPage, { countryMetadata } from "@/components/CountryLandingPage";

const PATH = "/software-house-lahore-pakistan";

export const metadata = countryMetadata(PATH);

export default function Page() {
  return <CountryLandingPage path={PATH} />;
}
