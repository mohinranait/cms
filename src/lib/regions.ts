/**
 * Country, currency and time zone choices for store settings. Names come
 * from Intl, so lists are built on the server and passed to forms as props
 * (browsers may know a slightly different set).
 */

/** ISO 3166-1 alpha-2 codes. */
const COUNTRY_CODES = (
  "AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ " +
  "CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR " +
  "GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP " +
  "KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT " +
  "MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW " +
  "SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG " +
  "UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW"
).split(" ");

export type Option = { value: string; label: string };

const byLabel = (a: Option, b: Option) => a.label.localeCompare(b.label);

export function isCountryCode(code: string): boolean {
  return COUNTRY_CODES.includes(code);
}

export function countryOptions(): Option[] {
  const names = new Intl.DisplayNames(["en"], { type: "region" });
  return COUNTRY_CODES.map((code) => ({ value: code, label: names.of(code) ?? code })).sort(byLabel);
}

export function isCurrencyCode(code: string): boolean {
  return Intl.supportedValuesOf("currency").includes(code);
}

export function currencyOptions(): Option[] {
  const names = new Intl.DisplayNames(["en"], { type: "currency" });
  return Intl.supportedValuesOf("currency")
    .map((code) => ({ value: code, label: `${code} — ${names.of(code) ?? code}` }))
    .sort((a, b) => a.value.localeCompare(b.value));
}

export function isTimeZone(zone: string): boolean {
  return zone === "UTC" || Intl.supportedValuesOf("timeZone").includes(zone);
}

/** Time zones with their current UTC offset, e.g. "(UTC+06:00) Asia/Dhaka". */
export function timeZoneOptions(): Option[] {
  const now = new Date();
  return ["UTC", ...Intl.supportedValuesOf("timeZone")]
    .map((zone) => {
      const offset =
        new Intl.DateTimeFormat("en", { timeZone: zone, timeZoneName: "longOffset" })
          .formatToParts(now)
          .find((p) => p.type === "timeZoneName")?.value ?? "GMT";
      const utc = offset === "GMT" ? "UTC+00:00" : offset.replace("GMT", "UTC");
      return { value: zone, label: `(${utc}) ${zone.replaceAll("_", " ")}`, sort: utc };
    })
    .sort((a, b) => toMinutes(a.sort) - toMinutes(b.sort) || a.value.localeCompare(b.value))
    .map(({ value, label }) => ({ value, label }));
}

function toMinutes(utc: string): number {
  const m = /UTC([+-])(\d{2}):(\d{2})/.exec(utc);
  if (!m) return 0;
  const minutes = Number(m[2]) * 60 + Number(m[3]);
  return m[1] === "-" ? -minutes : minutes;
}

export type RegionOptions = { countries: Option[]; currencies: Option[]; timeZones: Option[] };

export function regionOptions(): RegionOptions {
  return { countries: countryOptions(), currencies: currencyOptions(), timeZones: timeZoneOptions() };
}
