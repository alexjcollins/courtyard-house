import { canViewCosts, getCurrentViewer } from "@/lib/auth"
import { CLADDING_HTML } from "@/lib/cladding/page-html.generated"

// The cladding cut list is a self-contained page (vanilla JS + three.js), built by
// scripts/build-cladding.mjs from lib/cladding/.
//
// Intentionally public, like /solar-planner: anyone with the link sees the measurements, board
// order and 3D model. Cost sections are only sent with ?pricing in the URL AND to a signed-in
// viewer who can view costs (admins); everyone else gets the page with them stripped out.
export const dynamic = "force-dynamic"

// Markup between <!--COST--> markers and script between /*COST*/ markers.
const COST_BLOCKS = /<!--COST-->[\s\S]*?<!--\/COST-->|\/\*COST\*\/[\s\S]*?\/\*\/COST\*\//g
const APP_LINK = '<a class="back" href="/">← Courtyard House</a>'

export async function GET(request: Request) {
  const viewer = await getCurrentViewer()
  const pricing = new URL(request.url).searchParams.has("pricing")
  let html = pricing && viewer && canViewCosts(viewer) ? CLADDING_HTML : CLADDING_HTML.replace(COST_BLOCKS, "")
  // The link back into the app is only useful to people who can sign in to it.
  if (!viewer) html = html.replace(APP_LINK, "")

  return new Response(html, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "private, no-store",
    },
  })
}
