import React, { useEffect, useMemo, useState } from "react";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, Cell, LineChart, Line, AreaChart, Area, ScatterChart,
  Scatter, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  Treemap
} from "recharts";
import { LayoutDashboard, Package, Database, Search, RefreshCw, TrendingUp, DollarSign, Tags, BarChart3, ChevronLeft, ChevronRight, AlertCircle } from "lucide-react";
import "./App.css";

const API_BASE = process.env.REACT_APP_API_URL || "http://127.0.0.1:8000/api/v1";
const COLORS = ["#2563eb", "#06b6d4", "#8b5cf6", "#f59e0b", "#10b981", "#ef4444", "#ec4899", "#64748b"];
const money = (n) => `₱${Number(n || 0).toLocaleString("en-PH", {minimumFractionDigits:2, maximumFractionDigits:2})}`;
const unwrap = (payload) => payload?.data?.data ?? payload?.data ?? payload ?? [];
const attrs = (p) => p?.attributes ? ({id:p.id, ...p.attributes}) : p;
const safe = (v) => Array.isArray(v) ? v : [];

function Panel({title, subtitle, children, className=""}) {
  return <section className={`panel ${className}`}><div className="panel-heading"><div><h3>{title}</h3>{subtitle && <small>{subtitle}</small>}</div></div>{children}</section>;
}
function Metric({label,value,icon:Icon,detail}) {
  return <div className="metric"><div className="metric-top"><span>{label}</span><span className="metric-icon"><Icon size={18}/></span></div><strong>{value}</strong><small>{detail}</small></div>;
}
function ChartTip({active,payload,label}) {
  if (!active || !payload?.length) return null;
  return <div className="chart-tip"><b>{label}</b>{payload.map((p,i)=><div key={i}>{p.name || p.dataKey}: {typeof p.value==="number" ? p.value.toLocaleString() : p.value}</div>)}</div>;
}

export default function App() {
  const [queries,setQueries] = useState({});
  const [products,setProducts] = useState([]);
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState("");
  const [page,setPage] = useState(1);
  const [active,setActive] = useState("dashboard");
  const [search,setSearch] = useState("");

  const load = async () => {
    setLoading(true); setError("");
    try {
      const [qRes,pRes] = await Promise.all([
        fetch(`${API_BASE}/products/queries`, {headers:{Accept:"application/json"}}),
        fetch(`${API_BASE}/products`, {headers:{Accept:"application/json"}})
      ]);
      if (!qRes.ok) throw new Error(`Queries API returned ${qRes.status}`);
      const qJson = await qRes.json();
      const pJson = pRes.ok ? await pRes.json() : {};
      setQueries(unwrap(qJson) || {});
      const rawProducts = unwrap(pJson);
      const rows = rawProducts?.data || rawProducts;
      setProducts(safe(rows).map(attrs));
    } catch(e) {
      setError(`Unable to load query data. Make sure Laravel is running and the API is reachable at ${API_BASE}. ${e.message}`);
    } finally { setLoading(false); }
  };
  useEffect(()=>{load();},[]);

  const q = queries || {};
  const categoryTotals = safe(q.total_price_per_category).map(x=>({name:x.name, total:Number(x.total_price||0)})).sort((a,b)=>b.total-a.total);
  const categoryAverages = safe(q.average_price_per_category).map(x=>({name:x.name, average:Number(x.avg_price||0)}));
  const categoryMinimums = safe(q.lowest_price_per_category).map(x=>({name:x.name, minimum:Number(x.min_price||0)}));
  const electronicsBooks = safe(q.electronics_and_books).map(x=>({name:x.name, average:Number(x.avg_price||0)}));
  const ordered = safe(q.products_ordered_by_price).map(attrs);
  const firstFive = safe(q.first_five_products).map(attrs);
  const namePrice = safe(q.name_and_price).map(attrs);
  const withCategory = safe(q.products_with_category).map(p=>({...attrs(p), category:p.category?.name || p.category?.data?.id || "Unassigned"}));
  const filteredProducts = useMemo(()=>products.filter(p=>`${p.name||""} ${p.price||""}`.toLowerCase().includes(search.toLowerCase())),[products,search]);
  const total = Number(q.total_price||0), average=Number(q.average_price||0), highest=Number(q.highest_price||0), lowest=Number(q.lowest_price||0);
  const rangeData = [{name:"Lowest",value:lowest},{name:"Average",value:average},{name:"Highest",value:highest}];
  const priceBands = useMemo(()=>{
    const buckets = Array.from({length:10},(_,i)=>({range:`₱${i*50}–${(i+1)*50}`,count:0}));
    // Price distribution is calculated from the product records returned by the API when available.
    products.forEach(p=>{const price=Number(p.price ?? p.attributes?.price ?? 0); const idx=Math.min(9,Math.max(0,Math.floor(price/50))); buckets[idx].count++;});
    return buckets;
  },[products]);
  const expensive = [...products].sort((a,b)=>Number(b.price)-Number(a.price)).slice(0,10);
  const currentRows = filteredProducts.slice((page-1)*10,page*10);
  const maxPage = Math.max(1,Math.ceil(filteredProducts.length/10));

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><Database size={19}/></div><span>My Dashboard</span></div>
      <nav>
        <button className={active==="dashboard"?"selected":""} onClick={()=>{setActive("dashboard");document.getElementById("dashboard")?.scrollIntoView({behavior:"smooth"});}}><LayoutDashboard size={16}/>Dashboard</button>
        <button className={active==="products"?"selected":""} onClick={()=>{setActive("products");document.getElementById("products")?.scrollIntoView({behavior:"smooth"});}}><Package size={16}/>Products</button>
        <button className={active==="queries"?"selected":""} onClick={()=>{setActive("queries");document.getElementById("query-results")?.scrollIntoView({behavior:"smooth"});}}><Search size={16}/>Query Results</button>
      </nav>
      <div className="sidebar-foot"><br/><span>Dashboard</span></div>
    </aside>

    <main className="main-content">
      <header className="topbar"><div><span className="topbar-title">Dashboard</span><span className="crumb"> / Product Analytics</span></div><div className="top-actions"><span className="status-dot"/> API Dashboard <button className="refresh" onClick={load} title="Refresh data"><RefreshCw size={15}/></button></div></header>
      <div className="content" id="dashboard">
        <div className="page-title"><div><p className="eyebrow">PRODUCT API AND DATABASE QUERY RESULTS</p><h1>Dashboard</h1><p>Explore product data, query results, and price insights in one place.</p></div><button className="primary-btn" onClick={load}><RefreshCw size={15}/> Refresh data</button></div>
        {error && <div className="error-banner"><AlertCircle size={18}/><span>{error}</span></div>}
        {loading && <div className="loading-line">Loading database query results…</div>}
        <div className="metric-grid">
          <Metric label="Total Product Prices" value={money(total)} icon={DollarSign} detail="Sum of all product prices"/>
          <Metric label="Average Price" value={money(average)} icon={TrendingUp} detail="Average product price"/>
          <Metric label="Highest Price" value={money(highest)} icon={BarChart3} detail="Maximum product price"/>
          <Metric label="Lowest Price" value={money(lowest)} icon={Tags} detail="Minimum product price"/>
        </div>

        <div className="charts-grid">
          <Panel title="Total Price by Category" subtitle="SUM(price) grouped by category">
            <ResponsiveContainer width="100%" height={245}><BarChart data={categoryTotals.slice(0,12)} layout="vertical" margin={{left:10,right:20,top:4,bottom:4}}><CartesianGrid strokeDasharray="3 3" horizontal={false}/><XAxis type="number" tickFormatter={v=>`₱${Math.round(v/1000)}k`} fontSize={10}/><YAxis type="category" dataKey="name" width={92} fontSize={10}/><Tooltip content={<ChartTip/>}/><Bar dataKey="total" name="Total price" fill="#2563eb" radius={[0,5,5,0]}/></BarChart></ResponsiveContainer>
          </Panel>
          <Panel title="Product Share: Top 5 Categories" subtitle="Product count by category">
            <ResponsiveContainer width="100%" height={245}><PieChart><Pie data={categoryTotals.slice(0,5).map(x=>({name:x.name,value:x.total}))} dataKey="value" nameKey="name" cx="48%" cy="50%" innerRadius={48} outerRadius={88} paddingAngle={3}>{categoryTotals.slice(0,5).map((x,i)=><Cell key={x.name} fill={COLORS[i%COLORS.length]}/>)}</Pie><Tooltip formatter={v=>money(v)}/></PieChart></ResponsiveContainer>
            <div className="legend-row">{categoryTotals.slice(0,5).map((x,i)=><span key={x.name}><i style={{background:COLORS[i%COLORS.length]}}/>{x.name}</span>)}</div>
          </Panel>
          <Panel title="Average Price per Category" subtitle="AVG(price), sorted ascending">
            <ResponsiveContainer width="100%" height={245}><BarChart data={categoryAverages} layout="vertical" margin={{left:8,right:20}}><CartesianGrid strokeDasharray="3 3" horizontal={false}/><XAxis type="number" fontSize={10}/><YAxis type="category" dataKey="name" width={88} fontSize={10}/><Tooltip formatter={v=>money(v)}/><Bar dataKey="average" fill="#10b981" radius={[0,5,5,0]}/></BarChart></ResponsiveContainer>
          </Panel>
          <Panel title="Price Range: Lowest to Highest" subtitle="MIN(price), AVG(price), MAX(price)">
            <div className="range-wrap"><div className="range-value"><span>Average price</span><b>{money(average)}</b></div><div className="range-track"><div className="range-marker" style={{left:`${highest>lowest?Math.max(0,Math.min(100,((average-lowest)/(highest-lowest))*100)):50}%`}}/></div><div className="range-labels"><span>Lowest<br/><b>{money(lowest)}</b></span><span>Highest<br/><b>{money(highest)}</b></span></div></div>
            <div className="range-stats">{rangeData.map(x=><div key={x.name}><small>{x.name}</small><b>{money(x.value)}</b></div>)}</div>
          </Panel>
          <Panel title="Products per ₱50 Price Range" subtitle="Distribution of products by price band">
            <ResponsiveContainer width="100%" height={245}><AreaChart data={priceBands} margin={{left:0,right:12,top:12,bottom:0}}><CartesianGrid strokeDasharray="3 3"/><XAxis dataKey="range" fontSize={9}/><YAxis fontSize={10}/><Tooltip/><Area type="monotone" dataKey="count" stroke="#7c3aed" fill="#ddd6fe" strokeWidth={2}/></AreaChart></ResponsiveContainer>
          </Panel>
          <Panel title="Top 10 Most Expensive Products" subtitle="Highest product prices">
            <ResponsiveContainer width="100%" height={245}><BarChart data={expensive} layout="vertical" margin={{left:8,right:18}}><CartesianGrid strokeDasharray="3 3" horizontal={false}/><XAxis type="number" fontSize={10}/><YAxis type="category" dataKey="name" width={112} fontSize={9} tickFormatter={v=>v?.length>18?v.slice(0,18)+"…":v}/><Tooltip formatter={v=>money(v)}/><Bar dataKey="price" fill="#8b5cf6" radius={[0,5,5,0]}/></BarChart></ResponsiveContainer></Panel>
          <Panel title="Lowest Price per Category" subtitle="MIN(price) grouped by category">
            <ResponsiveContainer width="100%" height={245}><Treemap data={categoryMinimums.map(x=>({name:x.name,size:Math.max(1,x.minimum),minimum:x.minimum}))} dataKey="size" stroke="#fff" fill="#f87171"><Tooltip formatter={(v,n,p)=>money(p.payload.minimum)}/></Treemap></ResponsiveContainer>
          </Panel>
          <Panel title="Products with Price ≥ 3" subtitle="Filtered query result summary">
            <div className="filter-summary"><div className="filter-number">{safe(q.price_greater_than_or_equal).length.toLocaleString()}</div><div><b>Matching products</b><p>Products where price is greater than or equal to ₱3.00</p></div></div>
            <div className="progress-list"><div><span>Price ≥ ₱3</span><b>{safe(q.price_greater_than_or_equal).length}</b></div><div className="progress-bg"><i style={{width:`${Math.min(100, safe(q.price_greater_than_or_equal).length/Math.max(1,safe(q.price_greater_than_or_equal).length)*100)}%`}}/></div></div>
          </Panel>
          <Panel title="Average Price: Electronics vs Books" subtitle="Average price grouped for selected categories">
            <div className="compare-grid">{electronicsBooks.map((x,i)=><div key={x.name}><small>{x.name}</small><b style={{color:COLORS[i]}}>{money(x.average)}</b></div>)}</div>
            {electronicsBooks.length===2 && <p className="compare-note">{electronicsBooks[0].average>electronicsBooks[1].average?electronicsBooks[0].name:electronicsBooks[1].name} has the higher average price.</p>}
          </Panel>
        </div>

        <section className="product-section" id="products">
          <div className="section-head"><div><h2>Products</h2><p>Browse the products returned by the Product API.</p></div><div className="searchbox"><Search size={15}/><input placeholder="Search products..." value={search} onChange={e=>{setSearch(e.target.value);setPage(1);}}/></div></div>
          <div className="table-wrap"><table><thead><tr><th>ID</th><th>Product Name</th><th>Price</th><th>Created</th></tr></thead><tbody>{currentRows.map((p,i)=><tr key={p.id||i}><td>{p.id||"—"}</td><td>{p.name||"—"}</td><td>{money(p.price)}</td><td>{p.created_at?new Date(p.created_at).toLocaleDateString():"—"}</td></tr>)}{!currentRows.length&&<tr><td colSpan="4" className="empty">No products found.</td></tr>}</tbody></table></div>
          <div className="pagination"><span>Page {page} of {maxPage} · {filteredProducts.length.toLocaleString()} products</span><div><button disabled={page===1} onClick={()=>setPage(p=>p-1)}><ChevronLeft size={15}/> Previous</button><button disabled={page===maxPage} onClick={()=>setPage(p=>p+1)}>Next <ChevronRight size={15}/></button></div></div>
        </section>

        <section id="query-results" className="query-section">
          <div className="section-heading"><p className="eyebrow">DATABASE QUERY OUTPUT</p><h2>Query Results</h2><p>Tables below show the results of the Eloquent ORM queries.</p></div>
          <div className="query-grid">
            <QueryTable title="A. Name and price of all products" rows={namePrice} columns={[["name","Name"],["price","Price"]]}/>
            <QueryTable title="B. Products with their category" rows={withCategory} columns={[["id","ID"],["name","Name"],["category","Category"],["price","Price"]]}/>
            <QueryTable title="C. Products ordered by price (ascending)" rows={ordered} columns={[["id","ID"],["name","Name"],["price","Price"]]}/>
            <QueryTable title="D. First 5 products" rows={firstFive} columns={[["id","ID"],["name","Name"],["description","Description"],["price","Price"]]}/>
            <QueryTable title="E. Products with price ≥ 3" rows={safe(q.price_greater_than_or_equal).map(attrs)} columns={[["id","ID"],["name","Name"],["price","Price"]]}/>
            <QueryTable title="F. Products in the Electronics category" rows={safe(q.electronics).map(attrs)} columns={[["id","ID"],["name","Name"],["price","Price"]]}/>
            <QueryTable title="G. Total price per category" rows={categoryTotals} columns={[["name","Category"],["total","Total Price"]]}/>
            <QueryTable title="H. Average price per category" rows={categoryAverages} columns={[["name","Category"],["average","Average Price"]]}/>
            <QueryTable title="I. Lowest price per category" rows={categoryMinimums} columns={[["name","Category"],["minimum","Lowest Price"]]}/>
            <QueryTable title="J. Average price per category (sorted)" rows={safe(q.average_price_sorted)} columns={[["name","Category"],["avg_price","Average Price"]]}/>
          </div>
        </section>
        <footer>Activity 5 · Fluent ORM Dashboard <span>Powered by Laravel API & React</span></footer>
      </div>
    </main>
  </div>;
}

function QueryTable({title,rows,columns}) {
  const [expanded,setExpanded]=useState(false);
  const shown=expanded?rows:rows.slice(0,8);
  return <Panel title={title} subtitle={`${rows.length.toLocaleString()} rows`} className="query-panel">
    <div className="table-wrap"><table><thead><tr>{columns.map(([k,label])=><th key={k}>{label}</th>)}</tr></thead><tbody>{shown.map((r,i)=><tr key={r.id||i}>{columns.map(([k])=><td key={k}>{typeof r[k]==="number" && k!=="id" ? (k.includes("price")||["total","average","minimum","avg_price"].includes(k)?money(r[k]):r[k].toLocaleString()) : (r[k]??"—")}</td>)}</tr>)}{!rows.length&&<tr><td colSpan={columns.length} className="empty">No rows returned.</td></tr>}</tbody></table></div>
    {rows.length>8&&<button className="text-btn" onClick={()=>setExpanded(v=>!v)}>{expanded?"Show less":`Show all ${rows.length} rows`}</button>}
  </Panel>;
}
