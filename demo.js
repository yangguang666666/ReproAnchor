"use strict";
const cases=[{"base":"6918e69600810a4664e53653d6ff0290c3c4a788","id":"sphinx-doc__sphinx-9367","label":"Sphinx","name":"sphinx","patch":"diff --git a/tests/test_repro_agent_sphinx-doc__sphinx-9367.py b/tests/test_repro_agent_sphinx-doc__sphinx-9367.py\nnew file mode 100644\nindex 0000000..e69de29\n--- /dev/null\n+++ b/tests/test_repro_agent_sphinx-doc__sphinx-9367.py\n@@ -0,0 +1,8 @@\n+import ast\n+\n+from sphinx.pycode.ast import unparse\n+\n+\n+def test_single_element_tuple_unparse():\n+    node = ast.parse(\"(1,)\").body[0].value\n+    assert unparse(node) == \"(1,)\"\n","repo":"sphinx-doc/sphinx","stages":[{"heading":"A small difference in syntax","quote":"`(1,)` is rendered as `(1)`, but should keep the trailing comma.","tag":"Public issue","text":"A comma makes this a tuple. Removing it changes what a Python reader sees. The report provides the exact expected output."},{"heading":"Inspect the unfixed repository","items":["Locate tuple rendering code and recent commits","Read pycode AST test file","Read visit_Tuple and related AST rendering","Inspect existing AST unparse tests and implementation"],"tag":"4 operations","text":"The run recorded these repository operations in order."},{"heading":"Check the representation","quote":"assert unparse(node) == \"(1,)\"","tag":"Expected behavior","text":"Parse a one-item tuple and use the Sphinx AST renderer to turn it back into text. Compare the complete string, including the comma."},{"heading":"A second edit passes review","quote":"13 recorded model calls · 2 feedback rounds","tag":"Unfixed checkout","text":"The initial stage produced no usable patch. Two edits each triggered a failure on the unfixed code. Only the second passed the recorded validation check."},{"heading":"One new failing-to-passing test","quote":"test_single_element_tuple_unparse\nFAILED → PASSED","tag":"Local recheck","text":"The recheck found the renderer returned “(1)” before the fix. The same test passed on the fixed checkout."}],"title":"A one-item tuple loses its comma"},{"base":"5ca694b38d861c0e24cd8743753427dda839b90b","id":"matplotlib__matplotlib-26113","label":"Matplotlib","name":"matplotlib","patch":"diff --git a/lib/matplotlib/tests/test_repro_agent_matplotlib__matplotlib-26113.py b/lib/matplotlib/tests/test_repro_agent_matplotlib__matplotlib-26113.py\nnew file mode 100644\nindex 0000000..e69de29\n--- /dev/null\n+++ b/lib/matplotlib/tests/test_repro_agent_matplotlib__matplotlib-26113.py\n@@ -0,0 +1,75 @@\n+import numpy as np\n+from matplotlib import pyplot as plt\n+\n+\n+def _hexbin_issue_data():\n+    np.random.seed(42)\n+    x, y = np.random.multivariate_normal(\n+        [0.0, 0.0], [[1.0, 0.1], [0.1, 1.0]], size=250\n+    ).T\n+    z = np.ones_like(x)\n+    return x, y, z\n+\n+\n+def _finite_mask(collection):\n+    return np.isfinite(np.ma.filled(collection.get_array(), np.nan))\n+\n+\n+def test_hexbin_mincnt_without_c_control():\n+    x, y, _ = _hexbin_issue_data()\n+    fig, ax = plt.subplots()\n+    try:\n+        pc = ax.hexbin(\n+            x,\n+            y,\n+            mincnt=1,\n+            extent=[-3.0, 3.0, -3.0, 3.0],\n+            gridsize=(7, 7),\n+            linewidth=0.0,\n+        )\n+        values = np.ma.filled(pc.get_array(), np.nan).astype(float)\n+        finite_values = values[np.isfinite(values)]\n+\n+        assert finite_values.size > 0\n+        assert np.all(finite_values >= 1)\n+        assert np.any(finite_values == 1)\n+    finally:\n+        plt.close(fig)\n+\n+\n+def test_hexbin_mincnt_with_c_matches_without_c():\n+    x, y, z = _hexbin_issue_data()\n+    extent = [-3.0, 3.0, -3.0, 3.0]\n+    gridsize = (7, 7)\n+\n+    fig_none, ax_none = plt.subplots()\n+    fig_c, ax_c = plt.subplots()\n+    try:\n+        pc_none = ax_none.hexbin(\n+            x,\n+            y,\n+            mincnt=1,\n+            extent=extent,\n+            gridsize=gridsize,\n+            linewidth=0.0,\n+        )\n+        pc_c = ax_c.hexbin(\n+            x,\n+            y,\n+            C=z,\n+            reduce_C_function=np.sum,\n+            mincnt=1,\n+            extent=extent,\n+            gridsize=gridsize,\n+            linewidth=0.0,\n+        )\n+\n+        mask_none = _finite_mask(pc_none)\n+        mask_c = _finite_mask(pc_c)\n+\n+        assert mask_none.shape == mask_c.shape\n+        mismatch = int(np.count_nonzero(mask_none != mask_c))  # public-readout: writing-target-1; assertion-basis: writing-target-1\n+        assert mismatch == 0\n+    finally:\n+        plt.close(fig_none)\n+        plt.close(fig_c)\n","repo":"matplotlib/matplotlib","stages":[{"heading":"Two calls should agree","quote":"However, with `mincnt == 1` I'd expect the same gridpoints to be plotted, whether `C` is supplied or not...","tag":"Public issue","text":"The report compares two ways to plot the same grid. Supplying a value array changes which bins survive the minimum-count threshold."},{"heading":"Inspect the unfixed repository","items":["Locate hexbin and mincnt lines","Read repository file · lib/matplotlib/axes/_axes.py","Inspect hexbin code and tests"],"tag":"3 operations","text":"The run recorded these repository operations in order."},{"heading":"Compare finite bin masks","quote":"assert mismatch == 0","tag":"Expected behavior","text":"Use the same seeded data and grid in two plots. Pass an array of ones to one call and omit the optional values in the other. Count the positions where the finite-value masks disagree."},{"heading":"Keep the tested module","quote":"12 recorded model calls · 1 feedback round","tag":"Unfixed checkout","text":"Two tests ran on the unfixed version. The control passed and the comparison failed. The reviewer accepted the module and the next stage kept it intact."},{"heading":"One new failing-to-passing test","quote":"test_hexbin_mincnt_with_c_matches_without_c\nFAILED → PASSED","tag":"Local recheck","text":"The comparison changed from failing to passing. The control passed on both checkouts."}],"title":"The threshold for a hexagonal bin"},{"base":"51d37d1be95547059251076b3fadaa317750aab3","id":"pydata__xarray-7233","label":"xarray","name":"xarray","patch":"diff --git a/xarray/tests/test_repro_agent_pydata__xarray-7233.py b/xarray/tests/test_repro_agent_pydata__xarray-7233.py\nnew file mode 100644\nindex 0000000..e69de29\n--- /dev/null\n+++ b/xarray/tests/test_repro_agent_pydata__xarray-7233.py\n@@ -0,0 +1,18 @@\n+import numpy as np\n+import xarray as xr\n+\n+\n+def test_coarsen_construct_preserves_non_dimension_coordinates():\n+    da = xr.DataArray(np.arange(24), dims=[\"time\"])\n+    da = da.assign_coords(day=365 * da)\n+    ds = da.to_dataset(name=\"T\")\n+\n+    actual = ds.coarsen(time=12).construct(time=(\"year\", \"month\"))\n+\n+    assert \"day\" in actual.coords\n+    assert \"day\" not in actual.data_vars\n+    assert actual.coords[\"day\"].dims == (\"year\", \"month\")\n+    np.testing.assert_array_equal(\n+        actual.coords[\"day\"].values,\n+        (365 * np.arange(24)).reshape(2, 12),\n+    )\n","repo":"pydata/xarray","stages":[{"heading":"Preserve the role of a variable","quote":"All variables that were coordinates before the coarsen.construct stay as coordinates afterwards.","tag":"Public issue","text":"The example asks whether a coordinate keeps its role when the time axis is split into year and month."},{"heading":"Inspect the unfixed repository","items":["Show repo root and latest commit","Search file contents · xarray","Read repository file · xarray/core/rolling.py","Reproduce reported coarsen.construct coordinate demotion","Find construct method in rolling.py","Read repository file · xarray/core/rolling.py"],"tag":"6 operations","text":"The run recorded these repository operations in order."},{"heading":"Check metadata and values","quote":"assert \"day\" in actual.coords","tag":"Expected behavior","text":"Construct a 24-point time series with an extra coordinate called day. Reshape the time axis into two years of twelve months, then check membership, dimensions and values."},{"heading":"Turn a plan into a test","quote":"11 recorded model calls · 1 feedback round","tag":"Unfixed checkout","text":"The first checkpoint was empty. A revision produced a test that failed on the unfixed checkout and passed the recorded validation check."},{"heading":"One new failing-to-passing test","quote":"test_coarsen_construct_preserves_non_dimension_coordinates\nFAILED → PASSED","tag":"Local recheck","text":"The test failed before the fix and passed afterwards. That transition establishes differential behavior for this example."}],"title":"A coordinate becomes a data variable"}];
const labels=["Report","Inspect","Plan","Test","Score"];
const get=id=>document.getElementById(id);
function element(tag,txt){
 const e=document.createElement(tag);e.textContent=txt;return e;
}
function button(txt,act){
 const b=element("button",txt);b.type="button";b.addEventListener("click",act);return b;
}
let task=0,stage=0,timer=null;
function stop(){
 if(timer!==null)clearInterval(timer);timer=null;
 get("play").textContent=stage===4?"↻ Replay":"▶ Play";
 get("play").setAttribute("aria-pressed","false");
}
function update(){
 const x=cases[task],data=x.stages[stage];
 get("task").textContent=x.id;get("case-title").textContent=x.title;
 get("base").href="https://github.com/"+x.repo+"/tree/"+x.base;
 get("counter").textContent="Step 0"+(stage+1)+" / 05";get("meter").value=stage+1;
 get("badge").textContent=data.tag;
 get("body").replaceChildren(element("h4",data.heading),element("p",data.text));
 if(data.quote)get("body").append(element("blockquote",data.quote));
 if(data.items){
  const ol=document.createElement("ol");for(const a of data.items)ol.append(element("li",a));get("body").append(ol);
 }
 get("prev").disabled=stage===0;get("next").disabled=stage===4;
 if(stage===4)stop();
 if(timer===null)get("play").textContent=stage===4?"↻ Replay":"▶ Play";
 Array.from(get("cases").children).forEach((b,i)=>b.setAttribute("aria-pressed",String(i===task)));
 Array.from(get("stages").children).forEach((b,i)=>b.setAttribute("aria-pressed",String(i===stage)));
}
function setTask(k,change){
 task=k;stage=0;stop();
 const x=cases[task];get("patch").textContent=x.patch;get("artifact").open=false;
 if(change)try{history.replaceState(null,"","#demo-"+x.name);}catch{}
 update();
}
function manual(s){stop();stage=Math.min(4,Math.max(0,s));update();}
function route(){
 const k=cases.findIndex(c=>"#demo-"+c.name===location.hash);
 if(k>=0){setTask(k,false);get("demo").scrollIntoView();}
}
cases.forEach((v,n)=>get("cases").append(button(v.label,()=>setTask(n,true))));
labels.forEach((t,n)=>{
 const b=button(t,()=>manual(n));b.prepend(element("span","0"+(n+1)));get("stages").append(b);
});
get("play").addEventListener("click",()=>{
 if(timer!==null){stop();return;}
 if(stage===4)stage=0;
 timer=setInterval(()=>{stage++;update();},4400);
 get("play").textContent="Ⅱ Pause";get("play").setAttribute("aria-pressed","true");update();
});
get("prev").addEventListener("click",()=>manual(stage-1));get("next").addEventListener("click",()=>manual(stage+1));
get("save").addEventListener("click",()=>{
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([cases[task].patch],{type:"text/plain"}));
 a.download=cases[task].id+".patch";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
});
document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();});
window.addEventListener("hashchange",route);
get("explorer").hidden=false;setTask(0,false);route();

