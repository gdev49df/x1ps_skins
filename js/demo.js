// Живое демо меню на главной.
const $=s=>document.querySelector(s),sel={};let cur='Броня';
const side=$('.side'),box=$('.cards');
for(const k in D){const b=document.createElement('button');b.textContent=k;b.onclick=()=>{cur=k;$('#q').value='';show()};side.append(b)}
function show(){$('#ttl').textContent=cur;side.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.textContent==cur));
const q=$('#q').value.toLowerCase();box.innerHTML='';
[['Стандартный',''],...D[cur]].forEach(([n,src],i)=>{if(q&&!n.toLowerCase().includes(q))return;
const c=document.createElement('button');c.className='card'+((sel[cur]||0)==i?' on':'');
c.innerHTML='<i class="sw"></i><span class="pic">'+(src&&src[0]=='#'?'<i class="orb" style="background:radial-gradient(circle at 34% 30%,#fff,'+src+' 38%,#14101f)"></i>':src?'<img class="'+(cur=='Боссбары'?'bar':'')+'" src="'+src+'" alt="">':(i?'♪':'⊘'))+'</span><span class="name"></span>';
c.querySelector('.name').textContent=n;c.onclick=()=>{sel[cur]=i;const t=box.scrollTop;show();box.scrollTop=t};box.append(c)})}
$('#q').oninput=show;$('#m').oninput=e=>$('.win').style.setProperty('--m',e.target.value/100);show();
