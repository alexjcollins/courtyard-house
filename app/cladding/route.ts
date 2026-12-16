import { canViewCosts, requirePermission } from "@/lib/auth"
import { CLADDING_HTML } from "@/lib/cladding/page-html.generated"

// The cladding cut list is a self-contained page (vanilla JS + three.js), built by
// scripts/build-cladding.mjs from lib/cladding/. Signed-in viewers with cladding:view
// see it. Cost sections are only sent with ?pricing in the URL, and never to anyone who can't view costs.
export const dynamic = "force-dynamic"

// Markup between <!--COST--> markers and script between /*COST*/ markers.
const COST_BLOCKS = /<!--COST-->[\s\S]*?<!--\/COST-->|\/\*COST\*\/[\s\S]*?\/\*\/COST\*\//g

export async function GET(request: Request) {
  const viewer = await requirePermission("cladding:view")
  const pricing = new URL(request.url).searchParams.has("pricing")
  const html = pricing && canViewCosts(viewer) ? CLADDING_HTML : CLADDING_HTML.replace(COST_BLOCKS, "")

  return new Response(html, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "private, no-store",
    },
  })
}
