/* MONCAD geometry recognition.
   Adds non-destructive analysis controls to the existing floor-plan import panel.
   Depends on the editor's global `elements` array and earlier import-panel markup.
   Loaded at the original inline-script position to preserve initialization order.
   Recognition outputs are review hints, not validated wall/BIM objects.
*/
(function(){
  "use strict";
  var importPanel=document.getElementById("moncadFloorPlanImport");
  if(!importPanel || !Array.isArray(elements)) return;

  var area=document.createElement("div");
  area.id="moncadGeometryRecognition";
  area.style.cssText="margin-top:12px;padding-top:10px;border-top:1px solid #53647a;";
  area.innerHTML=
    "<h3 style='color:#d6b56d;margin:0 0 8px;'>GEOMETRY RECOGNITION</h3>"+
    "<p class='small'>Analyze imported linework for connected segments, possible wall pairs, closed boundaries, gaps and intersections. Analysis does not modify the drawing.</p>"+
    "<button type='button' class='fullbtn primary' id='moncadAnalyzeGeometry'>Analyze Drawing Geometry</button>"+
    "<button type='button' class='fullbtn' id='moncadRunRecognitionTests'>Run Recognition Tests</button>"+
    "<div id='moncadGeometryReport' class='small' style='margin-top:9px;padding:8px;background:#111b28;border:1px solid #35465a;border-radius:5px;'>No geometry analysis run yet.</div>";
  importPanel.appendChild(area);
  var report=area.querySelector("#moncadGeometryReport");

  function pointOf(x,y){return {x:Number(x),y:Number(y)};}
  function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y);}
  function lineOf(e){
    if(!e || e.type!=="line" || ![e.x,e.y,e.x2,e.y2].every(Number.isFinite))return null;
    if(dist(pointOf(e.x,e.y),pointOf(e.x2,e.y2))<0.0001)return null;
    return {x1:e.x,y1:e.y,x2:e.x2,y2:e.y2,layer:String(e.layer||"0"),source:e};
  }
  function cross(ax,ay,bx,by){return ax*by-ay*bx;}
  function segmentHit(a,b,tol){
    var rx=a.x2-a.x1,ry=a.y2-a.y1,sx=b.x2-b.x1,sy=b.y2-b.y1;
    var den=cross(rx,ry,sx,sy),qx=b.x1-a.x1,qy=b.y1-a.y1;
    if(Math.abs(den)<tol*0.0001)return null;
    var t=cross(qx,qy,sx,sy)/den,u=cross(qx,qy,rx,ry)/den;
    if(t<-tol||t>1+tol||u<-tol||u>1+tol)return null;
    return {x:a.x1+t*rx,y:a.y1+t*ry,t:t,u:u};
  }
  function analyze(list,tolerance){
    tolerance=Math.max(0.25,Number(tolerance)||2);
    var lines=list.map(lineOf).filter(Boolean);
    var nodes=[],edges=[],endpointRefs=[];
    function nodeFor(p){
      for(var i=0;i<nodes.length;i++)if(dist(nodes[i],p)<=tolerance)return i;
      nodes.push({x:p.x,y:p.y,edges:[]});return nodes.length-1;
    }
    lines.forEach(function(l,i){
      var a=nodeFor(pointOf(l.x1,l.y1)),b=nodeFor(pointOf(l.x2,l.y2));
      if(a===b)return;
      var edge={a:a,b:b,line:l,index:i};edges.push(edge);
      nodes[a].edges.push(edge);nodes[b].edges.push(edge);
    });
    var visited=new Set(),components=[];
    nodes.forEach(function(_,start){
      if(visited.has(start))return;
      var stack=[start],ns=[],es=new Set();visited.add(start);
      while(stack.length){
        var n=stack.pop();ns.push(n);
        nodes[n].edges.forEach(function(e){
          es.add(e);
          var other=e.a===n?e.b:e.a;
          if(!visited.has(other)){visited.add(other);stack.push(other);}
        });
      }
      components.push({nodes:ns,edges:Array.from(es)});
    });
    var loops=components.filter(function(c){
      return c.edges.length>=3 && c.nodes.every(function(n){return nodes[n].edges.length===2;});
    });
    var endpoints=[];
    edges.forEach(function(e){
      [e.a,e.b].forEach(function(n){
        if(nodes[n].edges.length===1)endpoints.push({node:n,point:nodes[n]});
      });
    });
    var gaps=[];
    for(var i=0;i<endpoints.length;i++)for(var j=i+1;j<endpoints.length;j++){
      if(endpoints[i].node===endpoints[j].node)continue;
      var d=dist(endpoints[i].point,endpoints[j].point);
      if(d>tolerance*0.5 && d<=tolerance*3)gaps.push({a:endpoints[i].point,b:endpoints[j].point,distance:d});
    }
    var intersections=[];
    for(var i=0;i<edges.length;i++)for(var j=i+1;j<edges.length;j++){
      var a=edges[i],b=edges[j];
      if(a.a===b.a||a.a===b.b||a.b===b.a||a.b===b.b)continue;
      var hit=segmentHit(a.line,b.line,0.000001);
      if(hit)intersections.push({x:hit.x,y:hit.y,edgeA:a,edgeB:b});
    }
    var wallLayerCount=lines.filter(function(l){return /wall|partition|masonry|block|structure/i.test(l.layer);}).length;
    var pairs=[];
    for(var i=0;i<lines.length;i++)for(var j=i+1;j<lines.length;j++){
      var a=lines[i],b=lines[j];
      var ax=a.x2-a.x1,ay=a.y2-a.y1,bx=b.x2-b.x1,by=b.y2-b.y1;
      var al=Math.hypot(ax,ay),bl=Math.hypot(bx,by);
      if(!al||!bl||Math.abs(cross(ax,ay,bx,by))/(al*bl)>0.015)continue;
      var separation=Math.abs(cross(ax,ay,b.x1-a.x1,b.y1-a.y1))/al;
      if(separation<tolerance*1.5||separation>tolerance*16)continue;
      var ux=ax/al,uy=ay/al;
      var a0=0,a1=al;
      var b0=(b.x1-a.x1)*ux+(b.y1-a.y1)*uy;
      var b1=(b.x2-a.x1)*ux+(b.y2-a.y1)*uy;
      var overlap=Math.max(0,Math.min(a1,Math.max(b0,b1))-Math.max(a0,Math.min(b0,b1)));
      if(overlap>=Math.min(al,bl)*0.6)pairs.push({a:a,b:b,separation:separation,overlap:overlap});
    }
    var closedPolygons=list.filter(function(e){return e&&e.type==="polygon"&&e.candidateRoomBoundary&&Array.isArray(e.points)&&e.points.length>=3;}).length;
    return {lineCount:lines.length,nodeCount:nodes.length,componentCount:components.length,
      closedChainCount:loops.length,closedPolylineCount:closedPolygons,
      openEndpoints:endpoints.length,nearbyEndpointPairs:gaps.length,gaps:gaps.slice(0,20),
      intersections:intersections.length,parallelPairs:pairs.length,wallLayerLineCount:wallLayerCount,
      components:components,edges:edges,nodes:nodes};
  }
  function showResult(r,title){
    report.innerHTML="<b>"+title+"</b><br>"+
      "Line segments: "+r.lineCount+"<br>"+
      "Connected components: "+r.componentCount+"<br>"+
      "Closed line chains: "+r.closedChainCount+"<br>"+
      "Closed polyline boundary candidates: "+r.closedPolylineCount+"<br>"+
      "Unconnected endpoints: "+r.openEndpoints+"<br>"+
      "Possible small gaps: "+r.nearbyEndpointPairs+"<br>"+
      "Unconnected line intersections: "+r.intersections+"<br>"+
      "Possible parallel wall pairs: "+r.parallelPairs+"<br>"+
      "Lines on wall-named layers: "+r.wallLayerLineCount+
      "<br><span style='color:#d6b56d'>These are recognition hints, not confirmed architectural objects. Review before editing.</span>";
  }
  area.querySelector("#moncadAnalyzeGeometry").addEventListener("click",function(){
    try{
      var result=analyze(elements,2);
      window.moncadLastGeometryAnalysis=result;
      showResult(result,"<b>Geometry analysis complete</b>");
      if(typeof setStatus==="function")setStatus("Geometry analysis: "+result.lineCount+" lines, "+result.closedChainCount+" closed chains, "+result.nearbyEndpointPairs+" possible gaps.");
    }catch(error){
      report.textContent="Analysis failed: "+(error&&error.message?error.message:"Unknown geometry error");
    }
  });
  function runTests(){
    var square=[
      {type:"line",x:0,y:0,x2:100,y2:0},
      {type:"line",x:100,y:0,x2:100,y2:100},
      {type:"line",x:100,y:100,x2:0,y2:100},
      {type:"line",x:0,y:100,x2:0,y2:0}
    ];
    var open=[{type:"line",x:0,y:0,x2:100,y2:0},{type:"line",x:101.5,y:0,x2:101.5,y2:100}];
    var crossing=[{type:"line",x:0,y:0,x2:100,y2:100},{type:"line",x:0,y:100,x2:100,y2:0}];
    var wallPair=[{type:"line",x:0,y:0,x2:100,y2:0},{type:"line",x:0,y:8,x2:100,y2:8}];
    var tests=[
      ["Closed four-edge chain recognized",analyze(square,1).closedChainCount===1],
      ["Open chain not called closed",analyze(square.slice(0,3),1).closedChainCount===0],
      ["Connected segments grouped",analyze(square,1).componentCount===1],
      ["Disconnected lines remain separate",analyze([{type:"line",x:0,y:0,x2:10,y2:0},{type:"line",x:100,y:0,x2:110,y2:0}],1).componentCount===2],
      ["Near endpoint gap flagged",analyze(open,1).nearbyEndpointPairs>=1],
      ["Crossing without shared endpoint detected",analyze(crossing,1).intersections===1],
      ["Parallel candidate pair detected",analyze(wallPair,1).parallelPairs===1],
      ["Wall-named layer counted",analyze([{type:"line",x:0,y:0,x2:10,y2:0,layer:"A-WALL"}],1).wallLayerLineCount===1],
      ["Zero-length line ignored",analyze([{type:"line",x:0,y:0,x2:0,y2:0}],1).lineCount===0],
      ["Analysis leaves source array unchanged",JSON.stringify(square)===JSON.stringify([
        {type:"line",x:0,y:0,x2:100,y2:0},{type:"line",x:100,y:0,x2:100,y2:100},
        {type:"line",x:100,y:100,x2:0,y2:100},{type:"line",x:0,y:100,x2:0,y2:0}])]
    ];
    return {passed:tests.filter(function(t){return t[1];}).length,failed:tests.filter(function(t){return !t[1];}).length,tests:tests};
  }
  area.querySelector("#moncadRunRecognitionTests").addEventListener("click",function(){
    var r=runTests();
    report.innerHTML="<b>Recognition tests: "+r.passed+" passed, "+r.failed+" failed</b><br>"+
      r.tests.map(function(t){return (t[1]?"✓ ":"✗ ")+t[0];}).join("<br>");
    if(typeof setStatus==="function")setStatus("Geometry recognition tests: "+r.passed+" passed, "+r.failed+" failed.");
  });
  window.moncadAnalyzeGeometry=analyze;
  window.moncadRunGeometryRecognitionTests=runTests;
})();
