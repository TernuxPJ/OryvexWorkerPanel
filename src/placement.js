// ============================================================================
// Oryvex Worker Panel — Exact ZEUS Region Changer (Cloudflare Worker Placement)
// Supports all 135 AWS, Azure & GCP cloud regions + Smart Placement + Off
// Works with both Cloudflare Workers and Cloudflare Pages (zero proxies)
// ============================================================================

import { DbService } from "./db.js";

export const COUNTRY_TO_ISO = {
  "United States": "US",
  "South Africa": "ZA",
  "Hong Kong": "HK",
  "Taiwan": "TW",
  "India": "IN",
  "Singapore": "SG",
  "Australia": "AU",
  "Indonesia": "ID",
  "Malaysia": "MY",
  "New Zealand": "NZ",
  "Thailand": "TH",
  "Japan": "JP",
  "South Korea": "KR",
  "Canada": "CA",
  "Germany": "DE",
  "Switzerland": "CH",
  "Ireland": "IE",
  "United Kingdom": "GB",
  "France": "FR",
  "Sweden": "SE",
  "Italy": "IT",
  "Spain": "ES",
  "Israel": "IL",
  "United Arab Emirates": "AE",
  "Bahrain": "BH",
  "Mexico": "MX",
  "Brazil": "BR",
  "Austria": "AT",
  "Belgium": "BE",
  "Chile": "CL",
  "Denmark": "DK",
  "Poland": "PL",
  "Qatar": "QA",
  "Norway": "NO",
  "Netherlands": "NL",
  "Finland": "FI",
  "Saudi Arabia": "SA",
};

export const PLACEMENT_DATA = {
  providers: {
    AWS: {
      regions: [
        { id: "us-east-1", name: "US East (N. Virginia)", country: "United States", iso: "US", location: "Northern Virginia" },
        { id: "us-east-2", name: "US East (Ohio)", country: "United States", iso: "US", location: "Ohio" },
        { id: "us-west-1", name: "US West (N. California)", country: "United States", iso: "US", location: "Northern California" },
        { id: "us-west-2", name: "US West (Oregon)", country: "United States", iso: "US", location: "Oregon" },
        { id: "af-south-1", name: "Africa (Cape Town)", country: "South Africa", iso: "ZA", location: "Cape Town" },
        { id: "ap-east-1", name: "Asia Pacific (Hong Kong)", country: "Hong Kong", iso: "HK", location: "Hong Kong" },
        { id: "ap-east-2", name: "Asia Pacific (Taipei)", country: "Taiwan", iso: "TW", location: "Taipei" },
        { id: "ap-south-1", name: "Asia Pacific (Mumbai)", country: "India", iso: "IN", location: "Mumbai" },
        { id: "ap-south-2", name: "Asia Pacific (Hyderabad)", country: "India", iso: "IN", location: "Hyderabad" },
        { id: "ap-southeast-1", name: "Asia Pacific (Singapore)", country: "Singapore", iso: "SG", location: "Singapore" },
        { id: "ap-southeast-2", name: "Asia Pacific (Sydney)", country: "Australia", iso: "AU", location: "Sydney" },
        { id: "ap-southeast-3", name: "Asia Pacific (Jakarta)", country: "Indonesia", iso: "ID", location: "Jakarta" },
        { id: "ap-southeast-4", name: "Asia Pacific (Melbourne)", country: "Australia", iso: "AU", location: "Melbourne" },
        { id: "ap-southeast-5", name: "Asia Pacific (Malaysia)", country: "Malaysia", iso: "MY", location: "Malaysia" },
        { id: "ap-southeast-6", name: "Asia Pacific (New Zealand)", country: "New Zealand", iso: "NZ", location: "New Zealand" },
        { id: "ap-southeast-7", name: "Asia Pacific (Thailand)", country: "Thailand", iso: "TH", location: "Thailand" },
        { id: "ap-northeast-1", name: "Asia Pacific (Tokyo)", country: "Japan", iso: "JP", location: "Tokyo" },
        { id: "ap-northeast-2", name: "Asia Pacific (Seoul)", country: "South Korea", iso: "KR", location: "Seoul" },
        { id: "ap-northeast-3", name: "Asia Pacific (Osaka)", country: "Japan", iso: "JP", location: "Osaka" },
        { id: "ca-central-1", name: "Canada (Central)", country: "Canada", iso: "CA", location: "Montreal" },
        { id: "ca-west-1", name: "Canada West (Calgary)", country: "Canada", iso: "CA", location: "Calgary" },
        { id: "eu-central-1", name: "Europe (Frankfurt)", country: "Germany", iso: "DE", location: "Frankfurt" },
        { id: "eu-central-2", name: "Europe (Zurich)", country: "Switzerland", iso: "CH", location: "Zurich" },
        { id: "eu-west-1", name: "Europe (Ireland)", country: "Ireland", iso: "IE", location: "Dublin" },
        { id: "eu-west-2", name: "Europe (London)", country: "United Kingdom", iso: "GB", location: "London" },
        { id: "eu-west-3", name: "Europe (Paris)", country: "France", iso: "FR", location: "Paris" },
        { id: "eu-north-1", name: "Europe (Stockholm)", country: "Sweden", iso: "SE", location: "Stockholm" },
        { id: "eu-south-1", name: "Europe (Milan)", country: "Italy", iso: "IT", location: "Milan" },
        { id: "eu-south-2", name: "Europe (Spain)", country: "Spain", iso: "ES", location: "Aragon" },
        { id: "il-central-1", name: "Israel (Tel Aviv)", country: "Israel", iso: "IL", location: "Tel Aviv" },
        { id: "me-central-1", name: "Middle East (UAE)", country: "United Arab Emirates", iso: "AE", location: "Abu Dhabi" },
        { id: "me-south-1", name: "Middle East (Bahrain)", country: "Bahrain", iso: "BH", location: "Bahrain" },
        { id: "mx-central-1", name: "Mexico (Central)", country: "Mexico", iso: "MX", location: "Queretaro" },
        { id: "sa-east-1", name: "South America (Sao Paulo)", country: "Brazil", iso: "BR", location: "Sao Paulo" },
      ],
    },
    Azure: {
      regions: [
        { id: "australiacentral", name: "Australia Central", country: "Australia", iso: "AU", location: "Canberra" },
        { id: "australiacentral2", name: "Australia Central 2", country: "Australia", iso: "AU", location: "Canberra" },
        { id: "australiaeast", name: "Australia East", country: "Australia", iso: "AU", location: "New South Wales" },
        { id: "australiasoutheast", name: "Australia Southeast", country: "Australia", iso: "AU", location: "Victoria" },
        { id: "austriaeast", name: "Austria East", country: "Austria", iso: "AT", location: "Vienna" },
        { id: "belgiumcentral", name: "Belgium Central", country: "Belgium", iso: "BE", location: "Brussels" },
        { id: "brazilsouth", name: "Brazil South", country: "Brazil", iso: "BR", location: "Sao Paulo State" },
        { id: "brazilsoutheast", name: "Brazil Southeast", country: "Brazil", iso: "BR", location: "Rio de Janeiro" },
        { id: "canadacentral", name: "Canada Central", country: "Canada", iso: "CA", location: "Toronto" },
        { id: "canadaeast", name: "Canada East", country: "Canada", iso: "CA", location: "Quebec" },
        { id: "centralindia", name: "Central India", country: "India", iso: "IN", location: "Pune" },
        { id: "centralus", name: "Central US", country: "United States", iso: "US", location: "Iowa" },
        { id: "chilecentral", name: "Chile Central", country: "Chile", iso: "CL", location: "Santiago" },
        { id: "denmarkeast", name: "Denmark East", country: "Denmark", iso: "DK", location: "Copenhagen" },
        { id: "eastasia", name: "East Asia", country: "Hong Kong", iso: "HK", location: "Hong Kong" },
        { id: "eastus", name: "East US", country: "United States", iso: "US", location: "Virginia" },
        { id: "eastus2", name: "East US 2", country: "United States", iso: "US", location: "Virginia" },
        { id: "francecentral", name: "France Central", country: "France", iso: "FR", location: "Paris" },
        { id: "francesouth", name: "France South", country: "France", iso: "FR", location: "Marseille" },
        { id: "germanynorth", name: "Germany North", country: "Germany", iso: "DE", location: "Berlin" },
        { id: "germanywestcentral", name: "Germany West Central", country: "Germany", iso: "DE", location: "Frankfurt" },
        { id: "indiasouthcentral", name: "India South Central", country: "India", iso: "IN", location: "Hyderabad" },
        { id: "indonesiacentral", name: "Indonesia Central", country: "Indonesia", iso: "ID", location: "Jakarta" },
        { id: "israelcentral", name: "Israel Central", country: "Israel", iso: "IL", location: "Central Israel" },
        { id: "italynorth", name: "Italy North", country: "Italy", iso: "IT", location: "Milan" },
        { id: "japaneast", name: "Japan East", country: "Japan", iso: "JP", location: "Tokyo" },
        { id: "japanwest", name: "Japan West", country: "Japan", iso: "JP", location: "Osaka" },
        { id: "koreacentral", name: "Korea Central", country: "South Korea", iso: "KR", location: "Seoul" },
        { id: "koreasouth", name: "Korea South", country: "South Korea", iso: "KR", location: "Busan" },
        { id: "malaysiawest", name: "Malaysia West", country: "Malaysia", iso: "MY", location: "Kuala Lumpur" },
        { id: "mexicocentral", name: "Mexico Central", country: "Mexico", iso: "MX", location: "Queretaro" },
        { id: "newzealandnorth", name: "New Zealand North", country: "New Zealand", iso: "NZ", location: "Auckland" },
        { id: "northcentralus", name: "North Central US", country: "United States", iso: "US", location: "Illinois" },
        { id: "northeurope", name: "North Europe", country: "Ireland", iso: "IE", location: "Ireland" },
        { id: "norwayeast", name: "Norway East", country: "Norway", iso: "NO", location: "Eastern Norway" },
        { id: "norwaywest", name: "Norway West", country: "Norway", iso: "NO", location: "Western Norway" },
        { id: "polandcentral", name: "Poland Central", country: "Poland", iso: "PL", location: "Warsaw" },
        { id: "qatarcentral", name: "Qatar Central", country: "Qatar", iso: "QA", location: "Doha" },
        { id: "southafricanorth", name: "South Africa North", country: "South Africa", iso: "ZA", location: "Johannesburg" },
        { id: "southafricawest", name: "South Africa West", country: "South Africa", iso: "ZA", location: "Cape Town" },
        { id: "southcentralus", name: "South Central US", country: "United States", iso: "US", location: "Texas" },
        { id: "southindia", name: "South India", country: "India", iso: "IN", location: "Chennai" },
        { id: "southeastasia", name: "Southeast Asia", country: "Singapore", iso: "SG", location: "Singapore" },
        { id: "spaincentral", name: "Spain Central", country: "Spain", iso: "ES", location: "Madrid" },
        { id: "swedencentral", name: "Sweden Central", country: "Sweden", iso: "SE", location: "Gavle" },
        { id: "switzerlandnorth", name: "Switzerland North", country: "Switzerland", iso: "CH", location: "Zurich" },
        { id: "switzerlandwest", name: "Switzerland West", country: "Switzerland", iso: "CH", location: "Geneva" },
        { id: "taiwannorth", name: "Taiwan North", country: "Taiwan", iso: "TW", location: "Taipei" },
        { id: "uaecentral", name: "UAE Central", country: "United Arab Emirates", iso: "AE", location: "Abu Dhabi" },
        { id: "uaenorth", name: "UAE North", country: "United Arab Emirates", iso: "AE", location: "Dubai" },
        { id: "uksouth", name: "UK South", country: "United Kingdom", iso: "GB", location: "London" },
        { id: "ukwest", name: "UK West", country: "United Kingdom", iso: "GB", location: "Cardiff" },
        { id: "westcentralus", name: "West Central US", country: "United States", iso: "US", location: "Wyoming" },
        { id: "westeurope", name: "West Europe", country: "Netherlands", iso: "NL", location: "Netherlands" },
        { id: "westindia", name: "West India", country: "India", iso: "IN", location: "Mumbai" },
        { id: "westus", name: "West US", country: "United States", iso: "US", location: "California" },
        { id: "westus2", name: "West US 2", country: "United States", iso: "US", location: "Washington" },
        { id: "westus3", name: "West US 3", country: "United States", iso: "US", location: "Phoenix" },
      ],
    },
    GCP: {
      regions: [
        { id: "africa-south1", name: "Johannesburg", country: "South Africa", iso: "ZA", location: "Johannesburg" },
        { id: "asia-east1", name: "Taiwan", country: "Taiwan", iso: "TW", location: "Changhua County" },
        { id: "asia-east2", name: "Hong Kong", country: "Hong Kong", iso: "HK", location: "Hong Kong" },
        { id: "asia-northeast1", name: "Tokyo", country: "Japan", iso: "JP", location: "Tokyo" },
        { id: "asia-northeast2", name: "Osaka", country: "Japan", iso: "JP", location: "Osaka" },
        { id: "asia-northeast3", name: "Seoul", country: "South Korea", iso: "KR", location: "Seoul" },
        { id: "asia-south1", name: "Mumbai", country: "India", iso: "IN", location: "Mumbai" },
        { id: "asia-south2", name: "Delhi", country: "India", iso: "IN", location: "Delhi" },
        { id: "asia-southeast1", name: "Singapore", country: "Singapore", iso: "SG", location: "Singapore" },
        { id: "asia-southeast2", name: "Jakarta", country: "Indonesia", iso: "ID", location: "Jakarta" },
        { id: "asia-southeast3", name: "Bangkok", country: "Thailand", iso: "TH", location: "Bangkok" },
        { id: "australia-southeast1", name: "Sydney", country: "Australia", iso: "AU", location: "Sydney" },
        { id: "australia-southeast2", name: "Melbourne", country: "Australia", iso: "AU", location: "Melbourne" },
        { id: "europe-central2", name: "Warsaw", country: "Poland", iso: "PL", location: "Warsaw" },
        { id: "europe-north1", name: "Finland", country: "Finland", iso: "FI", location: "Hamina" },
        { id: "europe-north2", name: "Stockholm", country: "Sweden", iso: "SE", location: "Stockholm" },
        { id: "europe-southwest1", name: "Madrid", country: "Spain", iso: "ES", location: "Madrid" },
        { id: "europe-west1", name: "Belgium", country: "Belgium", iso: "BE", location: "St. Ghislain" },
        { id: "europe-west2", name: "London", country: "United Kingdom", iso: "GB", location: "London" },
        { id: "europe-west3", name: "Frankfurt", country: "Germany", iso: "DE", location: "Frankfurt" },
        { id: "europe-west4", name: "Netherlands", country: "Netherlands", iso: "NL", location: "Eemshaven" },
        { id: "europe-west6", name: "Zurich", country: "Switzerland", iso: "CH", location: "Zurich" },
        { id: "europe-west8", name: "Milan", country: "Italy", iso: "IT", location: "Milan" },
        { id: "europe-west9", name: "Paris", country: "France", iso: "FR", location: "Paris" },
        { id: "europe-west10", name: "Berlin", country: "Germany", iso: "DE", location: "Berlin" },
        { id: "europe-west12", name: "Turin", country: "Italy", iso: "IT", location: "Turin" },
        { id: "me-central1", name: "Doha", country: "Qatar", iso: "QA", location: "Doha" },
        { id: "me-central2", name: "Dammam", country: "Saudi Arabia", iso: "SA", location: "Dammam" },
        { id: "me-west1", name: "Tel Aviv", country: "Israel", iso: "IL", location: "Tel Aviv" },
        { id: "northamerica-northeast1", name: "Montreal", country: "Canada", iso: "CA", location: "Montreal" },
        { id: "northamerica-northeast2", name: "Toronto", country: "Canada", iso: "CA", location: "Toronto" },
        { id: "northamerica-south1", name: "Mexico", country: "Mexico", iso: "MX", location: "Queretaro" },
        { id: "southamerica-east1", name: "Sao Paulo", country: "Brazil", iso: "BR", location: "Sao Paulo" },
        { id: "southamerica-west1", name: "Santiago", country: "Chile", iso: "CL", location: "Santiago" },
        { id: "us-central1", name: "Iowa", country: "United States", iso: "US", location: "Council Bluffs, Iowa" },
        { id: "us-east1", name: "South Carolina", country: "United States", iso: "US", location: "Moncks Corner, South Carolina" },
        { id: "us-east4", name: "Northern Virginia", country: "United States", iso: "US", location: "Ashburn, Virginia" },
        { id: "us-east5", name: "Columbus", country: "United States", iso: "US", location: "Columbus, Ohio" },
        { id: "us-south1", name: "Dallas", country: "United States", iso: "US", location: "Dallas, Texas" },
        { id: "us-west1", name: "Oregon", country: "United States", iso: "US", location: "The Dalles, Oregon" },
        { id: "us-west2", name: "Los Angeles", country: "United States", iso: "US", location: "Los Angeles, California" },
        { id: "us-west3", name: "Salt Lake City", country: "United States", iso: "US", location: "Salt Lake City, Utah" },
        { id: "us-west4", name: "Las Vegas", country: "United States", iso: "US", location: "Las Vegas, Nevada" },
      ],
    },
  },
};

export function resolvePlacementMeta(placementVal) {
  const cleanRaw = String(placementVal || "").trim().toLowerCase();
  if (!cleanRaw || cleanRaw === "none" || cleanRaw === "off") {
    return { placement: "off", iso: "", provider: "", name: "Off (Edge Default)", country: "Cloudflare Edge", location: "Nearest PoP" };
  }
  if (cleanRaw === "smart") {
    return { placement: "smart", iso: "SMART", provider: "Cloudflare", name: "Smart Placement", country: "Automatic", location: "Dynamic Optimal" };
  }
  const hasColon = cleanRaw.includes(":");
  const provPrefix = hasColon ? cleanRaw.split(":")[0] : null;
  const cleanId = hasColon ? cleanRaw.split(":")[1] : cleanRaw;
  for (const [prov, data] of Object.entries(PLACEMENT_DATA.providers)) {
    if (provPrefix && prov.toLowerCase() !== provPrefix) continue;
    const found = data.regions.find((r) => r.id.toLowerCase() === cleanId);
    if (found) {
      return {
        placement: `${prov.toLowerCase()}:${found.id.toLowerCase()}`,
        iso: found.iso || COUNTRY_TO_ISO[found.country] || "",
        provider: prov,
        name: found.name,
        country: found.country,
        location: found.location,
      };
    }
  }
  return { placement: cleanRaw, iso: "", provider: "", name: cleanRaw, country: "Targeted", location: cleanRaw };
}

function resolveScriptName(env, url) {
  if (env.WORKER_NAME) return env.WORKER_NAME;
  if (env.CF_PAGES_PROJECT_NAME) return env.CF_PAGES_PROJECT_NAME;
  const parts = (url.hostname || "").split(".");
  if (parts.length >= 3 && parts[parts.length - 2] === "pages" && parts[parts.length - 1] === "dev") {
    return parts[parts.length - 3];
  }
  return parts[0] || "oryvex-workerpanel";
}

function detectIsPages(env, url) {
  return Boolean(
    env.IS_PAGES === "true" ||
    env.CF_PAGES ||
    env.CF_PAGES_URL ||
    env.CF_PAGES_BRANCH ||
    (url.hostname && url.hostname.endsWith(".pages.dev"))
  );
}

function parsePlacementObj(p) {
  if (!p) return null;
  if (p.region) return String(p.region).toLowerCase();
  if (Array.isArray(p.target) && p.target.length > 0 && p.target[0].region) {
    return String(p.target[0].region).toLowerCase();
  }
  if (p.mode) {
    const m = String(p.mode).toLowerCase();
    if (m === "smart" || m === "off" || m === "targeted") return m;
  }
  return null;
}

async function resolveCloudflareAuth(env, bodyToken = null) {
  const dbToken = await DbService.getSetting(env.DB, "cf_token", null);
  const dbAccountId = await DbService.getSetting(env.DB, "cf_account_id", null);
  const token = (bodyToken || env.CF_API_TOKEN || dbToken || "").trim();
  let accountId = (env.CF_ACCOUNT_ID || dbAccountId || "").trim();
  if (!token) return { error: "TOKEN_REQUIRED" };
  const headers = { Authorization: `Bearer ${token}`, "User-Agent": "OryvexWorkerPanel/1.0" };
  if (!accountId) {
    const accRes = await fetch("https://api.cloudflare.com/client/v4/accounts", { headers });
    const accData = await accRes.json().catch(() => ({}));
    if (!accData.success || !Array.isArray(accData.result) || accData.result.length === 0) {
      return { error: "INVALID_TOKEN" };
    }
    accountId = accData.result[0].id;
    await DbService.setSetting(env.DB, "cf_account_id", accountId);
  }
  if (bodyToken) {
    await DbService.setSetting(env.DB, "cf_token", token);
  }
  return { token, accountId, headers };
}

export async function getPlacementStatus(request, env, url) {
  let bodyToken = null;
  if (request.method === "POST") {
    const body = await request.json().catch(() => ({}));
    bodyToken = body.cf_token || null;
  }
  const auth = await resolveCloudflareAuth(env, bodyToken);
  if (auth.error) {
    const saved = await DbService.getSetting(env.DB, "worker_placement", null);
    if (saved && auth.error === "TOKEN_REQUIRED") {
      return {
        ok: true,
        placement: saved,
        meta: resolvePlacementMeta(saved),
        tokenConfigured: false,
      };
    }
    return { ok: false, error: auth.error, status: 400 };
  }

  const { accountId, headers } = auth;
  const isPages = detectIsPages(env, url);
  const scriptName = resolveScriptName(env, url);
  let placement = null;

  if (isPages) {
    const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${accountId}/pages/projects/${scriptName}`, { headers });
    if (res.ok) {
      const data = await res.json().catch(() => ({}));
      placement = parsePlacementObj(data?.result?.deployment_configs?.production?.placement);
    }
  } else {
    const svcRes = await fetch(`https://api.cloudflare.com/client/v4/accounts/${accountId}/workers/services/${scriptName}`, { headers });
    if (svcRes.ok) {
      const svcData = await svcRes.json().catch(() => ({}));
      placement = parsePlacementObj(svcData?.result?.default_environment?.script?.placement);
    }
    if (!placement) {
      const setRes = await fetch(`https://api.cloudflare.com/client/v4/accounts/${accountId}/workers/scripts/${scriptName}/settings`, { headers });
      if (setRes.ok) {
        const setData = await setRes.json().catch(() => ({}));
        placement = parsePlacementObj(setData?.result?.placement);
      }
    }
  }

  const dbSaved = (await DbService.getSetting(env.DB, "worker_placement", ""))?.trim().toLowerCase();
  if (placement && placement !== "smart" && placement !== "targeted") {
    await DbService.setSetting(env.DB, "worker_placement", placement);
  } else if (dbSaved && dbSaved !== "smart" && dbSaved !== "off" && (!placement || placement === "targeted")) {
    placement = dbSaved;
  } else if (!placement) {
    placement = dbSaved || "smart";
  }

  const meta = resolvePlacementMeta(placement);
  return { ok: true, placement, meta, tokenConfigured: true };
}

export async function updateWorkerPlacement(request, env, url) {
  const body = await request.json().catch(() => ({}));
  const auth = await resolveCloudflareAuth(env, body.cf_token || null);
  if (auth.error) {
    return { ok: false, error: auth.error, status: 400 };
  }

  const { token, accountId, headers } = auth;
  const isPages = detectIsPages(env, url);
  const scriptName = resolveScriptName(env, url);
  const targetRegion = String(body.region || "smart").trim().toLowerCase();

  let placementConfig;
  if (targetRegion === "off") {
    placementConfig = { mode: "off" };
  } else if (targetRegion === "smart") {
    placementConfig = { mode: "smart" };
  } else {
    placementConfig = { region: targetRegion };
  }

  const applyPagesPlacement = async () => {
    let projectName = scriptName;
    let currentConfigs = {};
    let found = false;
    const getRes = await fetch(`https://api.cloudflare.com/client/v4/accounts/${accountId}/pages/projects/${projectName}`, { headers });
    if (getRes.ok) {
      const d = await getRes.json().catch(() => ({}));
      if (d.success && d.result) {
        found = true;
        currentConfigs = d.result.deployment_configs || {};
      }
    }
    if (!found) {
      const listRes = await fetch(`https://api.cloudflare.com/client/v4/accounts/${accountId}/pages/projects`, { headers });
      const listData = await listRes.json().catch(() => ({}));
      const match = (listData.result || []).find((p) => p.name === projectName || (url.hostname && url.hostname.includes(p.name))) || (listData.result || [])[0];
      if (match) {
        projectName = match.name;
        currentConfigs = match.deployment_configs || {};
      }
    }
    let patchRes = await fetch(`https://api.cloudflare.com/client/v4/accounts/${accountId}/pages/projects/${projectName}`, {
      method: "PATCH",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({
        deployment_configs: {
          production: { ...(currentConfigs.production || {}), placement: placementConfig },
          preview: { ...(currentConfigs.preview || {}), placement: placementConfig },
        },
      }),
    });
    if (!patchRes.ok) {
      const txt = await patchRes.text().catch(() => "");
      throw new Error("Cloudflare Pages placement error: " + txt.slice(0, 180));
    }
    try {
      const infoRes = await fetch(`https://api.cloudflare.com/client/v4/accounts/${accountId}/pages/projects/${projectName}`, { headers });
      const infoData = await infoRes.json().catch(() => ({}));
      const latestDepId = infoData?.result?.canonical_deployment?.id || infoData?.result?.latest_deployment?.id;
      if (latestDepId) {
        await fetch(`https://api.cloudflare.com/client/v4/accounts/${accountId}/pages/projects/${projectName}/deployments/${latestDepId}/retry`, {
          method: "POST",
          headers,
        });
      }
    } catch (_) {}
  };

  if (isPages) {
    await applyPagesPlacement();
  } else {
    // 1. Try Cloudflare Workers Script Settings PATCH first (preserves assets & modules cleanly)
    const settingsForm = new FormData();
    settingsForm.append("settings", JSON.stringify({ placement: placementConfig }));
    const patchRes = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${accountId}/workers/scripts/${scriptName}/settings`,
      { method: "PATCH", headers, body: settingsForm }
    );

    if (!patchRes.ok) {
      // 2. Fallback: ZEUS-exact full Worker multipart re-upload preserving all modules & bindings
      const contentRes = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${accountId}/workers/scripts/${scriptName}`,
        { method: "GET", headers }
      );
      if (!contentRes.ok) {
        if (contentRes.status === 404) {
          await applyPagesPlacement();
        } else {
          const errTxt = await contentRes.text().catch(() => "");
          throw new Error("Cloudflare Worker fetch failed: " + errTxt.slice(0, 180));
        }
      } else {
        const bindingsRes = await fetch(
          `https://api.cloudflare.com/client/v4/accounts/${accountId}/workers/scripts/${scriptName}/bindings`,
          { headers }
        );
        const bindingsData = await bindingsRes.json().catch(() => ({}));
        const newBindings = [];
        for (const b of bindingsData.result || []) {
          if (b.name === "CF_API_TOKEN" || b.name === "CF_ACCOUNT_ID") continue;
          if (b.type === "d1") newBindings.push({ type: "d1", name: b.name, id: b.database_id || b.id });
          else if (b.type === "kv_namespace") newBindings.push({ type: "kv_namespace", name: b.name, namespace_id: b.namespace_id || b.id });
          else if (b.type === "plain_text") newBindings.push({ type: "plain_text", name: b.name, text: b.text || "" });
          else if (b.type !== "secret_text") newBindings.push(b);
        }
        newBindings.push({ type: "secret_text", name: "CF_API_TOKEN", text: token });
        newBindings.push({ type: "secret_text", name: "CF_ACCOUNT_ID", text: accountId });

        const formData = new FormData();
        let mainModuleName = "index.js";
        const ct = contentRes.headers.get("content-type") || "";
        if (ct.includes("multipart/form-data")) {
          const oldForm = await contentRes.formData();
          for (const [k, v] of oldForm.entries()) {
            if (k === "metadata") continue;
            const filename = typeof v === "object" && v.name ? v.name : k;
            if (filename.endsWith("index.js") || filename === "worker.js") mainModuleName = filename;
            if (typeof v === "string") {
              formData.append(filename, new Blob([v], { type: "application/javascript+module" }), filename);
            } else {
              const buf = await v.arrayBuffer();
              formData.append(filename, new Blob([buf], { type: "application/javascript+module" }), filename);
            }
          }
        } else {
          const raw = await contentRes.text();
          formData.append("index.js", new Blob([raw], { type: "application/javascript+module" }), "index.js");
        }
        const metadata = {
          main_module: mainModuleName,
          compatibility_date: "2026-07-10",
          compatibility_flags: ["nodejs_compat", "allow_eval_during_startup"],
          bindings: newBindings,
          placement: placementConfig,
        };
        formData.append("metadata", new Blob([JSON.stringify(metadata)], { type: "application/json" }), "metadata.json");
        const deployRes = await fetch(
          `https://api.cloudflare.com/client/v4/accounts/${accountId}/workers/scripts/${scriptName}`,
          { method: "PUT", headers, body: formData }
        );
        if (!deployRes.ok) {
          const errText = await deployRes.text().catch(() => "");
          let msg = errText.slice(0, 180);
          try {
            const j = JSON.parse(errText);
            if (j.errors && j.errors.length > 0) msg = j.errors[0].message;
          } catch (_) {}
          throw new Error("Cloudflare placement deploy error: " + msg);
        }
      }
    }
  }

  const meta = resolvePlacementMeta(targetRegion);
  await DbService.setSetting(env.DB, "worker_placement", targetRegion);
  await env.DB.prepare("UPDATE users SET region_iso = ?").bind(meta.iso || null).run();

  return { ok: true, placement: targetRegion, meta };
}
