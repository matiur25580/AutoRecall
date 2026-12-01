const BASE="http://localhost:4100/api/v1";
async function request<T>(path:string,token?:string,init:RequestInit={}):Promise<T>{const response=await fetch(BASE+path,{...init,headers:{"Content-Type":"application/json",...(token?{Authorization:`Bearer ${token}`}:{}),...init.headers}});const data=response.status===204?undefined:await response.json().catch(()=>undefined);if(!response.ok)throw new Error(data?.error?.message??`Request failed (${response.status})`);return data as T;}
export interface Session{token:string;user:{id:string;name:string;email:string;role:string};organization:{id:string;name:string}}
export interface Vehicle{_id:string;catalogCode:string;make:string;model:string;modelYear:number;bodyStyle:string;fuelType:string;market:string;status:string}
export interface Partner{_id:string;partnerCode:string;name:string;type:string;city:string;region:string;country:string;contactName:string;email:string;phone:string;status:string;dailyCapacity:number}
export const api={
 register:(body:Record<string,string>)=>request<Session>("/auth/register",undefined,{method:"POST",body:JSON.stringify(body)}),
 login:(body:Record<string,string>)=>request<Session>("/auth/login",undefined,{method:"POST",body:JSON.stringify(body)}),
 me:(token:string)=>request<{user:Session["user"];organization:Session["organization"]}>("/auth/me",token),
 dashboard:(token:string)=>request<{metrics:{vehicleModels:number;activeVehicleModels:number;partners:number;activePartners:number;suspendedPartners:number}}>("/dashboard",token),
 vehicles:(token:string,q="")=>request<{data:Vehicle[];meta:{total:number}}>("/vehicles?limit=50"+(q?"&q="+encodeURIComponent(q):""),token),
 partners:(token:string,q="")=>request<{data:Partner[];meta:{total:number}}>("/service-partners?limit=50"+(q?"&q="+encodeURIComponent(q):""),token),
 createVehicle:(token:string,body:Record<string,unknown>)=>request<{data:Vehicle}>("/vehicles",token,{method:"POST",body:JSON.stringify(body)}),
 createPartner:(token:string,body:Record<string,unknown>)=>request<{data:Partner}>("/service-partners",token,{method:"POST",body:JSON.stringify(body)}),
 updateVehicleStatus:(token:string,id:string,status:string)=>request<{data:Vehicle}>(`/vehicles/${id}/status`,token,{method:"PATCH",body:JSON.stringify({status})}),
 updatePartnerStatus:(token:string,id:string,status:string)=>request<{data:Partner}>(`/service-partners/${id}/status`,token,{method:"PATCH",body:JSON.stringify({status})})
};