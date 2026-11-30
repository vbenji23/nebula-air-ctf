// Nébula Air — validation du code promo (v2.3, minifiée par le stagiaire)
(function(){var _0x1=[61,57,55,57,52,75,89,86,85],_0x2=[15,16,16,26,30,4,58,54,98,43,97,26,49,39,98,34,98,26,37,102,33,127,48,35,52,38,35,58,97,56],_0x3=String.fromCharCode(65,85,82,79,82,69);
function _0x4(s){return s.split('').reverse().map(function(c){return c.charCodeAt(0)+7})}
function _0x5(a,b){return a.length===b.length&&a.every(function(v,i){return v===b[i]})}
function _0x6(){return _0x2.map(function(v,i){return String.fromCharCode(v^_0x3.charCodeAt(i%_0x3.length))}).join('')}
document.getElementById('promo').addEventListener('submit',function(e){e.preventDefault();
var c=document.getElementById('code').value.trim().toUpperCase(),r=document.getElementById('resultat');
if(_0x5(_0x4(c),_0x1)){r.className='alert ok';r.textContent='-30 % appliqués ! Votre flag : '+_0x6();}
else{r.className='alert ko';r.textContent='Code invalide.';}});})();
