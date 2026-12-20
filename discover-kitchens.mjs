// Read-only partner scouting. Requires Node 20+ and a valid Swiggy MCP access token.
export async function discover({query, latitude, longitude, token}, send = fetch) {
  if (!query?.trim() || !Number.isFinite(latitude) || Math.abs(latitude)>90 ||
      !Number.isFinite(longitude) || Math.abs(longitude)>180) {
    throw new Error("Supply a cuisine and valid campus latitude and longitude.");
  }
  let version = "2025-03-26";
  let id = 0;
  async function call(method, params, notification = false) {
    const headers = {"Content-Type":"application/json", Accept:"application/json, text/event-stream"};
    if (token) headers.Authorization = "Bearer " + token;
    if (method !== "initialize") headers["MCP-Protocol-Version"] = version;
    const message = {jsonrpc:"2.0",method,params};
    if (!notification) message.id = ++id;
    const response = await send("https://mcp.swiggy.com/food", {
      method:"POST",headers,body:JSON.stringify(message),signal:AbortSignal.timeout(15000)
    });
    if (!response.ok) throw new Error("Swiggy MCP returned HTTP " + response.status + ". Check service access and the token.");
    if (notification) return;
    const rpc = await response.json();
    if (rpc.error || rpc.id !== message.id || !rpc.result) throw new Error("Swiggy MCP could not complete " + method);
    return rpc.result;
  }
  const hello = await call("initialize",{protocolVersion:version,capabilities:{},clientInfo:{name:"gateplate-scout",version:"1.0"}});
  version = hello.protocolVersion;
  await call("notifications/initialized",{},true);
  const catalog = await call("tools/list",{});
  if (!catalog.tools?.some(t=>t.name==="search_restaurants")) throw new Error("Restaurant discovery is unavailable in this session.");
  const result = await call("tools/call",{name:"search_restaurants",arguments:{query,latitude,longitude}});
  if (result.isError) throw new Error("Restaurant search failed. Check serviceability and session access.");
  const envelope = result.structuredContent?.data ? result.structuredContent : JSON.parse(result.content?.[0]?.text || "{}");
  if (envelope.success===false || !Array.isArray(envelope.data?.restaurants)) throw new Error("Swiggy did not return a restaurant list.");
  return envelope.data.restaurants.filter(r=>r.availabilityStatus==="OPEN").map(r=>({
    id:r.id, name:r.name, distanceKm:r.distanceKm, deliveryTime:r.deliveryTimeRange ?? r.deliveryTimeMinutes, area:r.areaName
  }));
}
import {pathToFileURL} from "node:url";
if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const [query, lat, lon] = process.argv.slice(2);
  try {console.log(JSON.stringify(await discover({query,latitude:parseFloat(lat),longitude:parseFloat(lon),token:process.env.SWIGGY_MCP_TOKEN}),null,2))}
  catch(error){console.error(error.message);process.exitCode=1}
}
