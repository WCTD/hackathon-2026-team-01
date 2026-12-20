/* Reading for older worlds: each lesson has two ways to read it.
   notes = clean textbook notes with a live graph and quick checks.
   case  = "The Abyss Files", a mission dossier where the math cracks the case.
   Rule for every check and stop: hints only, never the answer. */
window.READ={
limit:{
 notes:{
  title:'Limits',
  lead:'Where is the function heading? A limit answers that, even when the function breaks at the exact point.',
  blocks:[
   {def:{term:'Limit',text:'lim<sub>x→a</sub> f(x) = L means that as x gets closer and closer to a, from both sides, f(x) gets closer and closer to L. What happens <i>exactly at</i> a does not matter.'}},
   {h:'1. See it',p:'The function below is f(x) = (x² − 16)/(x − 4). At x = 4 it gives 0/0, so there is a hole. Drag the slider to move two points toward x = 4 from the left and the right. Watch what the outputs do.'},
   {graph:{f:x=>(x*x-16)/(x-4),a:4,xr:[0,8],yr:[0,13],label:'f(x) = (x² − 16)/(x − 4)'}},
   {check:{q:'Both outputs are closing in on one number. What is lim<sub>x→4</sub> (x² − 16)/(x − 4)?',a:['8'],h:['Drag the slider all the way right. Read the two output values.','The left output is a little under a whole number and the right output is a little over it. Which whole number?']}},
   {h:'2. Three ways to find a limit',list:[
     '<b>Plug in.</b> If the function is smooth at a (no division by zero), the limit is just f(a).',
     '<b>0/0 means simplify.</b> Factor the top and bottom, cancel the common factor, then plug in again.',
     '<b>x → ∞ for fractions of polynomials.</b> Compare the highest powers. Same power: the limit is the ratio of their coefficients. Higher power on the bottom: the limit is 0.']},
   {h:'3. Why 0/0 is not the answer',p:'0/0 does not mean 0 and it does not mean "no limit". It is a signal that the expression is hiding a factor. (x² − 16)/(x − 4) = (x − 4)(x + 4)/(x − 4), and away from x = 4 that is just x + 4. The hole sits on the line y = x + 4.'},
   {check:{q:'Try one: lim<sub>x→2</sub> (x² + x − 6)/(x − 2). Factor the top first. What is the limit?',a:['5'],h:['Find two numbers that multiply to −6 and add to 1. They give the factors of x² + x − 6.','x² + x − 6 = (x − 2)(x + 3). Cancel (x − 2). What is x + 3 when x = 2?']}},
   {h:'4. Limits at infinity',p:'When x is huge, only the highest powers matter. In (2x² + 5)/(x² + 1), the +5 and +1 become tiny next to x².'},
   {graph:{f:x=>(2*x*x+5)/(x*x+1),inf:true,xr:[0,40],yr:[0,6],label:'g(x) = (2x² + 5)/(x² + 1)'}},
   {check:{q:'What is lim<sub>x→∞</sub> (2x² + 5)/(x² + 1)?',a:['2'],h:['Both the top and the bottom have x² as the highest power.','Ignore the +5 and +1. What is 2x² divided by x²?']}},
   {key:['Plug in first.','0/0 → factor, cancel, plug in again.','x → ∞ → compare highest powers.','Check: plug in a number very close (like 3.999). It should land near your answer.']}
  ]},
 case:{
  no:'01',title:'The Ghost Reading',where:'Abyss Gate · depth 10,912 m',
  brief:'RIDDLER-1 has reached the Abyss Gate. The gate is sealed by a three-part lock, and every sensor on board glitches at the worst moment. Your job is to recover what the instruments were trying to say.',
  blocks:[
   {log:[['03:12:04','SONAR','Pressure sensor P(t) reporting. Model: P(t) = (t² − 16)/(t − 4).'],['03:12:05','SONAR','t = 3.9 → 7.9'],['03:12:06','SONAR','t = 3.99 → 7.99'],['03:12:07','SONAR','t = 4.00 → <span class="rderr">ERR 0/0</span>'],['03:12:08','SONAR','t = 4.01 → 8.01'],['03:12:09','CAPTAIN','The lock wants the reading at t = 4. The sensor died right there. Get me that number.']]},
   {evidence:'Exhibit A: sensor trace near t = 4',graph:{f:x=>(x*x-16)/(x-4),a:4,xr:[0,8],yr:[0,13],label:'P(t) = (t² − 16)/(t − 4)',v:'t'}},
   {stop:{n:1,who:'SONAR OFFICER',q:'The readings close in on one value from both sides. What is lim<sub>t→4</sub> P(t)? That is lock digit 1.',a:['8'],h:['Look at the log. What do 7.9, 7.99 and 8.01 have in common?','Drag the trace slider right. The left reading is just under a whole number and the right reading is just over it. Which one?','Factor the top: t² − 16 = (t − 4)(t + 4). Cancel (t − 4). What is t + 4 at t = 4?']}},
   {log:[['03:14:31','ENGINEER','Digit 1 accepted. Lock 2 runs on the hull-strain function.'],['03:14:32','ENGINEER','S(x) = (x² + x − 6)/(x − 2). The lock asks for S at x = 2.'],['03:14:33','ENGINEER','Plugging in gives 0/0 again. Somebody built this lock to be annoying.']]},
   {stop:{n:2,who:'ENGINEER',q:'0/0 means something cancels. Factor the top of S(x). What is lim<sub>x→2</sub> S(x)? That is lock digit 2.',a:['5'],h:['You need two numbers that multiply to −6 and add to +1.','Those numbers are −2 and +3, so the top is (x − 2)(x + 3). What is left after you cancel (x − 2)?','After canceling you have x + 3. Plug in x = 2.']}},
   {log:[['03:17:50','NAVIGATOR','Last lock. It listens for the homing beacon as we pull away.'],['03:17:51','NAVIGATOR','Signal B(x) = (2x² + 5)/(x² + 1), where x is distance. The lock wants the level it settles at far away.']]},
   {evidence:'Exhibit B: beacon signal as distance grows',graph:{f:x=>(2*x*x+5)/(x*x+1),inf:true,xr:[0,40],yr:[0,6],label:'B(x) = (2x² + 5)/(x² + 1)'}},
   {stop:{n:3,who:'NAVIGATOR',q:'What is lim<sub>x→∞</sub> B(x)? That is lock digit 3.',a:['2'],h:['When x is huge, which terms on the top and bottom matter most?','The highest power on top is 2x² and on the bottom is x². The +5 and +1 barely matter.','What is 2x² ÷ x²?']}},
   {gate:{open:'Gate open. RIDDLER-1 drops through the Abyss Gate.',next:'Case 02 · The Speed of the Dive: the depth gauge shows where the sub is, but not how fast it is falling. To find speed at one instant, you will need the derivative.'}}
  ]}
}
};
/* ===== World 5 · Deep Trench · THE TRENCH FILES ===== */
Object.assign(window.READ,{
quad:{
 notes:{title:'Parabolas',lead:'Throw anything and it traces a parabola. Learn to read its turning point and where it lands.',blocks:[
  {def:{term:'Vertex form',text:'y = a(x − h)² + k. The <b>vertex</b> (turning point) is (h, k). If a &gt; 0 the parabola opens up; if a &lt; 0 it opens down.'}},
  {h:'1. Move the vertex',p:'This is y = (x − h)² − 4. Slide h and watch the whole curve shift left and right. The lowest point always sits at (h, −4).'},
  {graph:{mode:'param',f:(x,h)=>(x-h)*(x-h)-4,p:[-3,3,.5,0],pv:'h',pl:'Slide h',xr:[-6,6],yr:[-5,10],label:'y = (x − h)² − 4',read:h=>`<span>vertex = <b>(${String(h).replace('-','−')}, −4)</b></span>`}},
  {check:{q:'What is the vertex of y = 2(x − 1)² + 5? Type it as (x, y).',a:['(1,5)','1,5'],h:['Vertex form is a(x − h)² + k and the vertex is (h, k).','Here h is the number subtracted from x and k is the number added at the end.']}},
  {h:'2. Roots: where it hits zero',p:'The roots are the x-values where y = 0, where the curve crosses the x-axis. Factor and set each factor to zero.'},
  {check:{q:'y = x² − 5x + 6. What is the smaller root?',a:['2'],h:['Find two numbers that multiply to 6 and add to −5.','The factors are (x − 2)(x − 3). Which x makes each factor zero? Pick the smaller.']}},
  {h:'3. Projectiles',p:'A height formula like h(t) = −5t² + 20t opens down. It peaks at the vertex and lands when h(t) = 0.'},
  {check:{q:'A ball follows h(t) = −5t² + 10t. After how many seconds does it land again?',a:['2','2s'],h:['Landing means h(t) = 0. Factor out −5t.','−5t(t − 2) = 0. One answer is t = 0 (the throw). What is the other?']}},
  {key:['Vertex form a(x − h)² + k → vertex (h, k).','a &lt; 0 opens down (a peak), a &gt; 0 opens up (a valley).','Roots: set y = 0 and factor.','The peak of a throw is halfway between the two roots.']}]},
 case:{series:'THE TRENCH FILES',no:'01',title:'The Flare Arc',where:'Deep Trench rim · depth 3,400 m',
  brief:'RIDDLER-1 has lost its guide lights at the edge of the Deep Trench. The only way to signal the support ship is a flare, and you get one shot. Work out its flight before the Captain fires.',
  blocks:[
   {log:[['21:40:02','ENGINEER','Flare model loaded. Height in meters: h(t) = −5t² + 30t + 35, t in seconds.'],['21:40:03','CAPTAIN','The ship\'s camera fires once, at the flare\'s highest point. When is that?']]},
   {evidence:'Exhibit A: predicted flare path',graph:{mode:'tan',f:t=>-5*t*t+30*t+35,df:t=>-10*t+30,xr:[0,8],yr:[0,100],at:1,v:'t',fy:'h',sl:'climb rate',label:'h(t) = −5t² + 30t + 35'}},
   {stop:{n:1,who:'ENGINEER',q:'At what time t does the flare reach its peak? Slide the point until the tangent goes flat.',a:['3','3s'],h:['At the very top the flare stops climbing, so the tangent is flat.','The vertex of at² + bt + c is at t = −b ÷ (2a). Here a = −5 and b = 30.','−30 ÷ (2 × −5) = ?']}},
   {log:[['21:41:17','SONAR','The ship needs the peak height to aim the camera.']]},
   {stop:{n:2,who:'SONAR',q:'How high is the flare at its peak, in meters?',a:['80','80m'],h:['Plug your peak time into h(t).','h(3) = −5(9) + 30(3) + 35. Work out each part.','−45 + 90 + 35 = ?']}},
   {log:[['21:42:50','NAVIGATOR','Ocean surface is h = 0. After the peak it falls back. When does it hit the water?']]},
   {stop:{n:3,who:'NAVIGATOR',q:'When does the flare land (h = 0)? Give the positive time.',a:['7','7s'],h:['Set −5t² + 30t + 35 = 0 and divide everything by −5.','You get t² − 6t − 7 = 0. Find two numbers that multiply to −7 and add to −6.','(t − 7)(t + 1) = 0. Which solution is a positive time?']}},
   {gate:{open:'Flare confirmed. The support ship locks on.',next:'Trench File 02 · Three Beacons: three distress beacons, three equations. Some have answers and some do not. The discriminant tells you which.'}}]}},

disc:{
 notes:{title:'The quadratic formula',lead:'Some quadratics will not factor. The formula solves every one, and one small piece of it tells you how many answers to expect.',blocks:[
  {def:{term:'Quadratic formula',text:'For ax² + bx + c = 0: x = (−b ± √(b² − 4ac)) ÷ 2a. The part under the root, <b>D = b² − 4ac</b>, is the <b>discriminant</b>.'}},
  {h:'1. What the discriminant tells you',list:['<b>D &gt; 0:</b> two real solutions. The parabola crosses the x-axis twice.','<b>D = 0:</b> one solution. The vertex just touches the axis.','<b>D &lt; 0:</b> no real solutions. The parabola never reaches the axis.']},
  {graph:{mode:'param',f:(x,c)=>x*x-2*x+c,p:[-3,4,.5,-2],pv:'c',pl:'Slide c',xr:[-3,5],yr:[-5,10],label:'y = x² − 2x + c',read:c=>{const D=4-4*c;return`<span>D = 4 − 4c = <b>${String(D).replace('-','−')}</b></span><span>crosses the axis <b>${D>0?'2 times':D===0?'once':'0 times'}</b></span>`}}},
  {check:{q:'What is the discriminant of x² + x − 6?',a:['25'],h:['D = b² − 4ac. Here a = 1, b = 1, c = −6.','1² − 4(1)(−6) = 1 + ? ']}},
  {check:{q:'How many real solutions does 3x² + 2x + 1 = 0 have?',a:['0','none','zero'],h:['Work out D = b² − 4ac with a = 3, b = 2, c = 1.','D = 4 − 12. Is that positive, zero or negative?']}},
  {h:'2. Using the formula',p:'Work out D first, take its square root, then build the two answers with + and −.'},
  {check:{q:'Solve x² − 2x − 8 = 0 with the formula. What is the larger solution?',a:['4'],h:['a = 1, b = −2, c = −8. D = 4 + 32 = 36, and √36 = 6.','x = (2 ± 6) ÷ 2. Work out the + version.']}},
  {key:['D = b² − 4ac decides the number of solutions.','Watch the signs: −b flips the sign of b, and −4ac with a negative c becomes +.','Divide the whole top by 2a, not just the root.']}]},
 case:{series:'THE TRENCH FILES',no:'02',title:'Three Beacons',where:'Trench wall · depth 4,150 m',
  brief:'Three distress beacons are pinging from the trench wall. Each one\'s signal is coded as a quadratic. Real solutions mean a real survivor pod; no real solutions means a decoy planted by the rival sub GLOOM-7.',
  blocks:[
   {log:[['02:11:40','COMMS','Beacon A equation: 2x² − 5x + 3 = 0.'],['02:11:41','COMMS','The decoder only needs the discriminant to classify it.']]},
   {stop:{n:1,who:'COMMS',q:'What is the discriminant of 2x² − 5x + 3?',a:['1'],h:['D = b² − 4ac with a = 2, b = −5, c = 3.','(−5)² = 25 and 4 × 2 × 3 = 24.','25 − 24 = ?']}},
   {log:[['02:13:02','SONAR','Beacon B: x² + 2x + 5 = 0. Signal pattern looks off.']]},
   {evidence:'Exhibit A: beacon B signal curve',graph:{mode:'param',f:(x,c)=>x*x+2*x+c,p:[5,5,1,5],pv:'c',pl:'c (fixed)',xr:[-5,3],yr:[-2,12],label:'y = x² + 2x + 5'}},
   {stop:{n:2,who:'SONAR',q:'How many real solutions does beacon B have? (0 means decoy.)',a:['0','none','zero'],h:['Does the curve ever touch the x-axis?','D = 2² − 4(1)(5). Work it out.','D = 4 − 20, which is negative. How many real solutions is that?']}},
   {log:[['02:15:30','CAPTAIN','Beacon C is real. Its equation 2x² + 3x − 2 = 0 gives the pod\'s distance in km. Distances are positive.']]},
   {stop:{n:3,who:'CAPTAIN',q:'Solve 2x² + 3x − 2 = 0. What is the positive solution?',a:['1/2','0.5','.5'],h:['D = 3² − 4(2)(−2) = 9 + 16 = 25. √25 = 5.','x = (−3 ± 5) ÷ (2 × 2) = (−3 ± 5) ÷ 4.','Use the + sign: (−3 + 5) ÷ 4 = ?']}},
   {gate:{open:'Survivor pod located. GLOOM-7\'s decoy is logged.',next:'Trench File 03 · The Spreading Bloom: something glowing is multiplying in the dark, faster every hour.'}}]}},

growth:{
 notes:{title:'Exponential growth and decay',lead:'Adding the same amount is linear. Multiplying by the same amount is exponential, and it gets huge fast.',blocks:[
  {def:{term:'Exponential model',text:'A = P(1 + r)ᵗ. P is the start, r is the percent change per step as a decimal, and t is the number of steps. Growth: r &gt; 0. Decay: r &lt; 0, for example losing 20% means multiplying by 0.8.'}},
  {h:'1. Feel the rate',p:'Start with 100. Slide the growth rate and see how fast the curve bends upward after 10 steps.'},
  {graph:{mode:'param',f:(x,r)=>100*Math.pow(1+r,x),p:[-.3,.5,.05,.1],pv:'r',pl:'Growth rate r',xr:[0,10],yr:[0,1000],ghost:0,label:'A = 100(1 + r)ᵗ (dashed: r = 0)',read:r=>`<span>after 10 steps: <b>${Math.round(100*Math.pow(1+r,10)).toLocaleString()}</b></span>`}},
  {check:{q:'$1000 earns 10% interest per year. How much is there after 2 years?',a:['1210','$1210','1,210'],h:['Each year multiplies by 1.10.','1000 × 1.1 × 1.1 = ?']}},
  {check:{q:'A sample of 80 g halves every day. How much is left after 3 days, in grams?',a:['10','10g'],h:['Halving means multiplying by 1/2 each day.','80 → 40 → ? → ?']}},
  {h:'2. Growth factor',p:'The number you multiply by each step is the growth factor b = 1 + r. A 6% rise means b = 1.06. A 15% drop means b = 0.85.'},
  {check:{q:'A population drops by 15% each year. What do you multiply by each year?',a:['0.85','.85'],h:['Decay: b = 1 − r.','1 − 0.15 = ?']}},
  {key:['Same percent each step → exponential.','Growth factor b = 1 + r; decay factor b = 1 − r.','Doubling: × 2 each period. Halving: × 0.5.']}]},
 case:{series:'THE TRENCH FILES',no:'03',title:'The Spreading Bloom',where:'Glow caves · depth 5,020 m',
  brief:'The glow caves are filling with bioluminescent algae. It doubles every 2 hours, and if it coats the sensors RIDDLER-1 goes blind. Meanwhile the oxygen scrubber is leaking.',
  blocks:[
   {log:[['06:00:00','SONAR','Algae count at 06:00: 300 colonies. Doubling time: 2 hours.'],['06:00:04','CAPTAIN','How bad is it by noon?']]},
   {evidence:'Exhibit A: colony growth',graph:{mode:'dots',t:n=>300*Math.pow(2,n-1),N:3,n:2,xr:[0,4],yr:[0,1500],label:'Colonies every 2 hours: 300, 600, …'}},
   {stop:{n:1,who:'SONAR',q:'How many colonies at 12:00 (6 hours later)?',a:['2400','2,400'],h:['6 hours is how many 2-hour doublings?','3 doublings: 300 × 2 × 2 × 2.','300 × 8 = ?']}},
   {log:[['06:05:12','ENGINEER','Oxygen reserve 800 L. The leak loses 25% of what is left every hour.']]},
   {stop:{n:2,who:'ENGINEER',q:'How many liters of oxygen are left after 2 hours?',a:['450','450l'],h:['Losing 25% means keeping 75%. Multiply by 0.75 each hour.','800 × 0.75 = 600 after 1 hour.','600 × 0.75 = ?']}},
   {log:[['06:07:40','NAVIGATOR','Patch applied. Now the reserve grows 5% per hour from the backup tank.']]},
   {stop:{n:3,who:'NAVIGATOR',q:'What growth factor do you multiply by each hour?',a:['1.05'],h:['Growth factor = 1 + r.','5% as a decimal is 0.05.']}},
   {gate:{open:'Sensors cleared. Oxygen stable.',next:'Trench File 04 · The Quake Logger: the trench is shaking, and the readings jump by powers of ten.'}}]}},

log:{
 notes:{title:'Logarithms',lead:'A logarithm undoes an exponent. It answers one question: what power?',blocks:[
  {def:{term:'Logarithm',text:'log<sub>b</sub> x = y means b<sup>y</sup> = x. So log₂ 8 = 3 because 2³ = 8.'}},
  {h:'1. The log curve',p:'Logs grow, but slowly. Each time x multiplies by the base, the log goes up by just 1. Slide the base.'},
  {graph:{mode:'param',f:(x,b)=>Math.log(x)/Math.log(b),p:[2,10,1,2],pv:'base b',pl:'Slide the base',xr:[0,32],yr:[-2,6],label:'y = log<sub>b</sub> x',read:b=>`<span>log<sub>${b}</sub> ${b*b} = <b>2</b></span><span>log<sub>${b}</sub> 1 = <b>0</b></span>`}},
  {check:{q:'What is log₃ 81?',a:['4'],h:['Ask: 3 to what power is 81?','3, 9, 27, 81. How many 3s did you multiply?']}},
  {check:{q:'What is log₁₀ 0.01?',a:['-2','−2'],h:['0.01 = 1/100 = 1/10².','A negative power means one over. 10 to what power is 1/100?']}},
  {h:'2. Logs in the real world',p:'Earthquakes (Richter), sound (decibels) and acidity (pH) use logs. Each step of 1 on the scale means 10 times as much.'},
  {check:{q:'Solve log₂ x = 5.',a:['32'],h:['Rewrite as an exponent: 2⁵ = x.','2 × 2 × 2 × 2 × 2 = ?']}},
  {key:['log<sub>b</sub> x asks "b to what power gives x?"','log<sub>b</sub> 1 = 0 and log<sub>b</sub> b = 1.','Rewrite a log equation as an exponent to solve it.']}]},
 case:{series:'THE TRENCH FILES',no:'04',title:'The Quake Logger',where:'Fault line · depth 6,300 m',
  brief:'The trench floor is cracking. The quake logger stores everything as logarithms to save space, and the Captain needs real numbers before choosing a route.',
  blocks:[
   {log:[['11:32:08','SONAR','Logger entry: log₂(echo count) = ?, echo count = 64.'],['11:32:09','SONAR','The decoder wants the exponent.']]},
   {stop:{n:1,who:'SONAR',q:'What is log₂ 64?',a:['6'],h:['2 to what power is 64?','2, 4, 8, 16, 32, 64. Count the doublings.']}},
   {log:[['11:35:44','ENGINEER','Two quakes logged: magnitude 5 this morning, magnitude 7 just now.'],['11:35:45','CAPTAIN','How many times stronger was the second shake?']]},
   {stop:{n:2,who:'ENGINEER',q:'On the Richter scale each step is 10 times stronger. How many times stronger is magnitude 7 than magnitude 5?',a:['100'],h:['The difference is 7 − 5 = 2 steps.','Each step multiplies by 10. So 10 × 10 = ?']}},
   {log:[['11:38:19','NAVIGATOR','The safe route opens after a pressure code: 3ˣ = 81. Solve for x.']]},
   {evidence:'Exhibit A: powers of 3',graph:{mode:'dots',t:n=>Math.pow(3,n-1),N:4,n:3,xr:[0,5],yr:[0,30],label:'3⁰, 3¹, 3², …'}},
   {stop:{n:3,who:'NAVIGATOR',q:'Solve 3ˣ = 81.',a:['4'],h:['This is the same as x = log₃ 81.','3 × 3 = 9, 9 × 3 = 27, 27 × 3 = ?. How many 3s?']}},
   {gate:{open:'Route plotted around the fault.',next:'Trench File 05 · The Cable Angle: a tow cable, a steep wall and a right triangle.'}}]}},

trig:{
 notes:{title:'Right-triangle trig',lead:'If you know one angle and one side of a right triangle, you can find every other side.',blocks:[
  {def:{term:'SOH CAH TOA',text:'<b>sin θ</b> = opposite ÷ hypotenuse, <b>cos θ</b> = adjacent ÷ hypotenuse, <b>tan θ</b> = opposite ÷ adjacent. "Opposite" and "adjacent" are relative to the angle θ.'}},
  {h:'1. Change the angle',p:'The hypotenuse stays 10. As θ grows the opposite side grows and the adjacent side shrinks. Their ratios to 10 are sin and cos.'},
  {graph:{mode:'tri',hyp:10,at:30,label:'Right triangle with hypotenuse 10'}},
  {check:{q:'A 10 m ladder leans at 30° to the ground. How high up the wall does it reach? (sin 30° = 0.5)',a:['5','5m'],h:['The height is opposite the 30° angle and the ladder is the hypotenuse.','opposite = hypotenuse × sin θ = 10 × 0.5.']}},
  {check:{q:'Opposite = 3 and adjacent = 4. What is tan θ? (fraction or decimal)',a:['3/4','0.75','.75'],h:['tan = opposite ÷ adjacent.','3 ÷ 4 = ?']}},
  {h:'2. Special angles to know',list:['sin 30° = cos 60° = 1/2','sin 45° = cos 45° ≈ 0.707','tan 45° = 1 (opposite and adjacent are equal)']},
  {check:{q:'What is cos 60°? (fraction or decimal)',a:['1/2','0.5','.5'],h:['cos 60° equals sin of the other angle in the triangle, 30°.','Slide the triangle to 60°. Adjacent ÷ hypotenuse = 5 ÷ 10.']}},
  {key:['Label the sides from the angle first: opposite, adjacent, hypotenuse.','Pick the ratio that uses the side you know and the side you want.','tan θ = 1 means θ = 45°.']}]},
 case:{series:'THE TRENCH FILES',no:'05',title:'The Cable Angle',where:'Trench wall · depth 7,110 m',
  brief:'RIDDLER-1 has snagged on a ledge. A tow cable runs from the sub up to an anchor on the wall. Every number the crew needs comes from one right triangle.',
  blocks:[
   {log:[['15:02:31','ENGINEER','Tow cable length 20 m, angle to the horizontal 30°.'],['15:02:32','CAPTAIN','How far above us is the anchor?']]},
   {evidence:'Exhibit A: cable triangle (scaled to hypotenuse 10)',graph:{mode:'tri',hyp:10,at:30,label:'Cable as hypotenuse'}},
   {stop:{n:1,who:'ENGINEER',q:'Height of the anchor = 20 × sin 30°. What is it, in meters?',a:['10','10m'],h:['sin 30° = 1/2.','Half of 20 is ?']}},
   {log:[['15:05:10','NAVIGATOR','Second line: 13 m long, reaching 12 m along the ledge. The winch needs cos of its angle.']]},
   {stop:{n:2,who:'NAVIGATOR',q:'What is cos θ for that line? (fraction)',a:['12/13'],h:['cos = adjacent ÷ hypotenuse.','The adjacent side runs along the ledge and the line itself is the hypotenuse.']}},
   {log:[['15:07:48','SONAR','Last brace: 9 m up and 9 m across. What angle does it make?']]},
   {stop:{n:3,who:'SONAR',q:'What is the angle in degrees?',a:['45','45°'],h:['tan θ = opposite ÷ adjacent = 9 ÷ 9.','tan θ = 1. Which angle has equal opposite and adjacent sides?']}},
   {gate:{open:'Winch engaged. RIDDLER-1 swings free.',next:'Trench File 06 · Whale Song: something huge is singing in waves, and the sonar can only read sine curves.'}}]}},

unit:{
 notes:{title:'Unit circle and waves',lead:'Walk around a circle of radius 1. Your height traces a sine wave, the same shape as sound and tides.',blocks:[
  {def:{term:'Unit circle',text:'For an angle θ measured from the positive x-axis, the point on the circle of radius 1 is (cos θ, sin θ). So cos θ is the x-coordinate and sin θ is the y-coordinate.'}},
  {h:'1. Circle to wave',p:'Slide the angle. The pink dot on the right plots the height sin θ against θ. One full turn draws one full wave.'},
  {graph:{mode:'circle',at:30,label:'Unit circle and y = sin θ'}},
  {check:{q:'What is cos 180°?',a:['-1','−1'],h:['Slide the angle to 180°. Where is the point?','At 180° the point is on the left side of the circle. What is its x-coordinate?']}},
  {h:'2. Amplitude and period',p:'In y = A sin(Bx), <b>A</b> is the amplitude, the height of the wave. The <b>period</b>, the length of one wave, is 360° ÷ B (or 2π ÷ B in radians).'},
  {graph:{mode:'param',f:(x,A)=>A*Math.sin(x*Math.PI/180),p:[1,5,1,2],pv:'A',pl:'Amplitude A',xr:[0,720],yr:[-6,6],ghost:1,label:'y = A sin x (x in degrees, dashed: A = 1)'}},
  {check:{q:'What is the amplitude of y = 5 sin(3x)?',a:['5'],h:['In y = A sin(Bx), A is the number in front.']}},
  {check:{q:'What is the period of y = sin(3x), in degrees?',a:['120','120°'],h:['Period = 360° ÷ B.','Here B = 3. 360 ÷ 3 = ?']}},
  {key:['(cos θ, sin θ) is the point on the unit circle.','sin 30° = 1/2, sin 90° = 1, cos 180° = −1.','y = A sin(Bx): amplitude A, period 360° ÷ B.']}]},
 case:{series:'THE TRENCH FILES',no:'06',title:'Whale Song',where:'Open trench · depth 7,800 m',
  brief:'Sonar picks up a deep song. Something enormous is moving beside RIDDLER-1. The sonar stores everything as sine waves, and the crew must decode it before deciding whether to run.',
  blocks:[
   {log:[['19:44:01','SONAR','Song model: y = 4 sin(2x), x in degrees.'],['19:44:02','CAPTAIN','How loud is it? Give me the amplitude.']]},
   {evidence:'Exhibit A: recorded wave',graph:{mode:'param',f:(x,B)=>4*Math.sin(B*x*Math.PI/180),p:[2,2,1,2],pv:'B',pl:'B (fixed)',xr:[0,360],yr:[-5,5],label:'y = 4 sin(2x)'}},
   {stop:{n:1,who:'SONAR',q:'What is the amplitude of the song?',a:['4'],h:['The amplitude is the number in front of sin.','Look at the highest point on the graph.']}},
   {stop:{n:2,who:'SONAR',q:'What is the period of y = 4 sin(2x), in degrees?',a:['180','180°'],h:['Period = 360° ÷ B.','B = 2. Check the graph: where does the first full wave end?']}},
   {log:[['19:47:30','NAVIGATOR','The animal is at bearing 150° on our circle. I need its height reading, sin 150°.']]},
   {evidence:'Exhibit B: bearing circle',graph:{mode:'circle',at:120,label:'Bearing on the unit circle'}},
   {stop:{n:3,who:'NAVIGATOR',q:'What is sin 150°? (fraction or decimal)',a:['1/2','0.5','.5'],h:['Slide to 150°. The y-coordinate is sin θ.','150° is 30° short of 180°, so its height matches sin 30°.']}},
   {gate:{open:'It is a giant whale. Friendly. It swims on.',next:'Trench File 07 · The Cipher Machine: GLOOM-7 is sending coded messages, and the code is a function.'}}]}},

func:{
 notes:{title:'Functions, composition and inverses',lead:'A function is a machine: one input in, one output out. Chain machines together, or run one backward.',blocks:[
  {def:{term:'Composition and inverse',text:'f(g(x)) means: do g first, then feed the result into f. The inverse f⁻¹ undoes f: if f(a) = b, then f⁻¹(b) = a. Its graph is the mirror image of f across the line y = x.'}},
  {h:'1. The mirror',p:'f(x) = 2x + 1 is blue and its inverse (x − 1)/2 is pink. Slide the point: every (a, b) on f has a twin (b, a) on f⁻¹.'},
  {graph:{mode:'inv',f:x=>2*x+1,fi:x=>(x-1)/2,xr:[-4,6],yr:[-4,6],at:1,label:'f(x) = 2x + 1 (blue), f⁻¹ (pink), y = x (dashed)'}},
  {check:{q:'f(x) = x + 4 and g(x) = 2x. What is f(g(3))?',a:['10'],h:['Inside first: g(3) = 2 × 3.','Now put that answer into f: f(6) = 6 + 4.']}},
  {check:{q:'f(x) = x ÷ 3. What is f⁻¹(7)?',a:['21'],h:['The inverse undoes "divide by 3".','What do you divide by 3 to get 7?']}},
  {h:'2. Order matters',p:'f(g(x)) and g(f(x)) are usually different. Always work from the inside out.'},
  {check:{q:'f(x) = x² and g(x) = x − 3. What is f(g(5))?',a:['4'],h:['Inside first: g(5) = 5 − 3.','Then square it.']}},
  {key:['f(g(x)): inside first, then outside.','To find an inverse, undo the steps in reverse order.','f and f⁻¹ are mirror images across y = x.']}]},
 case:{series:'THE TRENCH FILES',no:'07',title:'The Cipher Machine',where:'Trench floor · depth 8,450 m',
  brief:'COMMS has intercepted GLOOM-7\'s radio. Their cipher is a function, and we have the formula. Decode the messages before they reach the Abyss Gate first.',
  blocks:[
   {log:[['23:10:55','COMMS','Cipher: f(x) = 3x − 4. Intercepted code number: 11.'],['23:10:56','CAPTAIN','We need the original number. Run the machine backward.']]},
   {evidence:'Exhibit A: cipher and its mirror',graph:{mode:'inv',f:x=>3*x-4,fi:x=>(x+4)/3,xr:[-2,12],yr:[-2,12],at:4,label:'f(x) = 3x − 4 and f⁻¹'}},
   {stop:{n:1,who:'COMMS',q:'What is f⁻¹(11)?',a:['5'],h:['f multiplies by 3 and then subtracts 4. Undo it in reverse order.','Add 4 first: 11 + 4 = 15.','Then divide by 3.']}},
   {log:[['23:13:20','COMMS','Second message is double-locked: first g(x) = x² + 1, then f.'],['23:13:21','COMMS','Input: 2. What comes out of f(g(2))?']]},
   {stop:{n:2,who:'COMMS',q:'With g(x) = x² + 1 and f(x) = 3x − 4, what is f(g(2))?',a:['11'],h:['Inside first: g(2) = 2² + 1.','g(2) = 5. Now find f(5) = 3 × 5 − 4.']}},
   {log:[['23:15:02','ENGINEER','They switched the order on the last one: g(f(3)).']]},
   {stop:{n:3,who:'ENGINEER',q:'What is g(f(3))?',a:['26'],h:['Inside first: f(3) = 3 × 3 − 4.','f(3) = 5. Now find g(5) = 5² + 1.']}},
   {gate:{open:'Messages decoded: GLOOM-7 is heading for the Abyss Gate.',next:'Trench File 08 · The Depth Markers: the route to the gate is marked by beacons in a pattern.'}}]}},

seq:{
 notes:{title:'Sequences and series',lead:'Patterns that add the same amount, or multiply by the same amount, can be predicted far into the future.',blocks:[
  {def:{term:'Two kinds',text:'<b>Arithmetic:</b> add d each time, aₙ = a₁ + (n − 1)d. <b>Geometric:</b> multiply by r each time, aₙ = a₁ · rⁿ⁻¹. A <b>series</b> is the sum of the terms.'}},
  {h:'1. Arithmetic: straight steps',p:'3, 7, 11, 15, … adds 4 each time, so the terms line up in a straight line.'},
  {graph:{mode:'dots',t:n=>3+4*(n-1),N:10,n:4,sum:true,xr:[0,11],yr:[0,45],label:'aₙ = 3 + 4(n − 1)'}},
  {check:{q:'What is the 12th term of 5, 8, 11, …?',a:['38'],h:['a₁ = 5 and d = 3. Use aₙ = a₁ + (n − 1)d.','5 + 11 × 3 = ?']}},
  {h:'2. Geometric: curving growth',p:'3, 6, 12, 24, … doubles each time. The terms curve up fast.'},
  {check:{q:'What is the 6th term of 3, 6, 12, …?',a:['96'],h:['a₁ = 3 and r = 2. Use aₙ = a₁ · rⁿ⁻¹.','3 × 2⁵ = 3 × 32.']}},
  {h:'3. Adding an arithmetic series',p:'Pair the first and last terms: each pair has the same total. Sum = n × (first + last) ÷ 2.'},
  {check:{q:'What is 1 + 2 + 3 + … + 100?',a:['5050','5,050'],h:['n = 100, first = 1, last = 100.','100 × 101 ÷ 2 = ?']}},
  {key:['Arithmetic: add d. aₙ = a₁ + (n − 1)d.','Geometric: multiply by r. aₙ = a₁ · rⁿ⁻¹.','Arithmetic sum = n × (first + last) ÷ 2.']}]},
 case:{series:'THE TRENCH FILES',no:'08',title:'The Depth Markers',where:'Final descent · depth 9,900 m',
  brief:'The last stretch to the Abyss Gate is pitch black. Old survey beacons mark the route in a pattern. Predict the pattern and RIDDLER-1 can race GLOOM-7 to the gate.',
  blocks:[
   {log:[['04:20:10','NAVIGATOR','First beacon at 200 m below the ledge, then one every 150 m deeper.'],['04:20:11','CAPTAIN','Where is the 10th beacon?']]},
   {evidence:'Exhibit A: beacon depths',graph:{mode:'dots',t:n=>200+150*(n-1),N:4,n:3,xr:[0,5],yr:[0,800],label:'Beacon depths: 200, 350, 500, …'}},
   {stop:{n:1,who:'NAVIGATOR',q:'How deep (in m below the ledge) is the 10th beacon?',a:['1550','1,550'],h:['a₁ = 200 and d = 150.','a₁₀ = 200 + 9 × 150.','9 × 150 = 1350. Add 200.']}},
   {log:[['04:23:47','SONAR','Ping strength halves at each beacon: 64, 32, 16, …']]},
   {stop:{n:2,who:'SONAR',q:'What is the ping strength at the 7th beacon?',a:['1'],h:['a₁ = 64 and r = 1/2.','64 → 32 → 16 → 8 → … Keep halving until the 7th term.']}},
   {log:[['04:26:30','ENGINEER','Battery check. Each beacon we pass costs 2, 4, 6, … units, rising by 2 each time, for 20 beacons.']]},
   {stop:{n:3,who:'ENGINEER',q:'What is the total cost 2 + 4 + 6 + … + 40?',a:['420'],h:['There are 20 terms; first = 2, last = 40.','Sum = 20 × (2 + 40) ÷ 2.']}},
   {gate:{open:'RIDDLER-1 reaches the Abyss Gate first.',next:'The Abyss Files · Case 01 · The Ghost Reading (Calculus, Limits): the gate is locked, and every sensor glitches right where you need it.'}}]}}
});
/* ===== World 6 · The Abyss · THE ABYSS FILES (Case 01 = limit) ===== */
Object.assign(window.READ,{
deriv:{
 notes:{title:'The derivative',lead:'Speed at one exact instant. Slope at one exact point. That is the derivative.',blocks:[
  {def:{term:'Derivative',text:'f′(x) is the slope of the <b>tangent line</b> to the curve at x, the instant rate of change. It is the limit of the slopes of secant lines: f′(x) = lim<sub>h→0</sub> (f(x + h) − f(x)) ÷ h.'}},
  {h:'1. Slide along the curve',p:'This is f(x) = x². Slide the point and read the tangent\'s slope at several places. Look for a pattern between x and the slope.'},
  {graph:{mode:'tan',f:x=>x*x,df:x=>2*x,slope:true,xr:[-4,4],yr:[-2,16],at:1,label:'f(x) = x²'}},
  {check:{q:'Using the pattern you found, what is the slope of x² at x = 7?',a:['14'],h:['Compare: at x = 1 the slope is 2, at x = 2 it is 4, at x = 3 it is 6.','The slope is always 2 times x. What is 2 × 7?']}},
  {h:'2. Average vs instant',p:'Average rate between two points = change in f ÷ change in x (a secant line). The derivative shrinks that gap to zero.'},
  {check:{q:'For f(x) = x², what is the average rate of change from x = 1 to x = 3?',a:['4'],h:['Average rate = (f(3) − f(1)) ÷ (3 − 1).','(9 − 1) ÷ 2 = ?']}},
  {check:{q:'Position s(t) = t² meters. At what time t is the speed 10 m/s?',a:['5','5s'],h:['Speed is s′(t) = 2t.','Solve 2t = 10.']}},
  {key:['Derivative = slope of the tangent = instant rate of change.','For x², the derivative is 2x.','Position → derivative → velocity.']}]},
 case:{no:'02',title:'The Speed of the Dive',where:'Beyond the gate · depth 11,200 m',
  brief:'Past the Abyss Gate the sub is falling freely. The depth gauge only shows where RIDDLER-1 is, not how fast it is sinking. Speed has to be reconstructed from position.',
  blocks:[
   {log:[['00:00:00','ENGINEER','Free-fall depth model: d(t) = t² meters below the gate, t in seconds.'],['00:00:05','CAPTAIN','If we pass 10 m/s at t = 5 the hull alarm trips. Are we there?']]},
   {evidence:'Exhibit A: depth trace with tangent',graph:{mode:'tan',f:t=>t*t,df:t=>2*t,xr:[0,6],yr:[0,36],at:2,v:'t',fy:'d',sl:'speed',label:'d(t) = t²'}},
   {stop:{n:1,who:'ENGINEER',q:'What is the speed d′(5) in m/s?',a:['10'],h:['The speed is the slope of the tangent at t = 5.','For d(t) = t², d′(t) = 2t.','2 × 5 = ?']}},
   {log:[['00:00:14','SONAR','The log only kept two samples: d(2) = 4 m and d(4) = 16 m.']]},
   {stop:{n:2,who:'SONAR',q:'What was the average speed from t = 2 to t = 4, in m/s?',a:['6'],h:['Average speed = change in depth ÷ change in time.','(16 − 4) ÷ (4 − 2) = ?']}},
   {log:[['00:00:20','NAVIGATOR','The ballast fires when speed hits exactly 14 m/s. When will that be?']]},
   {stop:{n:3,who:'NAVIGATOR',q:'At what time t is d′(t) = 14?',a:['7','7s'],h:['Set the speed formula equal to 14.','2t = 14. Solve for t.']}},
   {gate:{open:'Ballast timed. The dive slows.',next:'Abyss File 03 · Engine Diagnostics: the engines speak in polynomials, and the power rule is the only translator.'}}]}},

power:{
 notes:{title:'The power rule',lead:'One quick rule finds the derivative of any polynomial, no limits needed.',blocks:[
  {def:{term:'Power rule',text:'d/dx xⁿ = n·xⁿ⁻¹. Bring the power down in front and subtract 1 from the power. A number in front stays: d/dx 5x³ = 15x². The derivative of a constant is 0.'}},
  {h:'1. Check it on x³',p:'The rule says the slope of x³ is 3x². Slide and compare: at x = 2 the slope should be 3 × 4 = 12.'},
  {graph:{mode:'tan',f:x=>x*x*x,df:x=>3*x*x,slope:true,xr:[-2.5,2.5],yr:[-10,10],at:1,label:'f(x) = x³'}},
  {check:{q:'What is the derivative of 5x⁴, evaluated at x = 1?',a:['20'],h:['Power rule: 5x⁴ → 5 × 4 x³ = 20x³.','Now put x = 1 into 20x³.']}},
  {h:'2. Term by term',p:'Differentiate each term separately and add. f(x) = x³ − 6x → f′(x) = 3x² − 6.'},
  {check:{q:'f(x) = x³ − 6x. What is f′(2)?',a:['6'],h:['f′(x) = 3x² − 6.','3 × 4 − 6 = ?']}},
  {check:{q:'What is the derivative of f(x) = 8?',a:['0'],h:['A constant never changes. What is the slope of a flat line?']}},
  {key:['xⁿ → n·xⁿ⁻¹.','Constants in front stay; constants on their own vanish.','Work term by term.']}]},
 case:{no:'03',title:'Engine Diagnostics',where:'Abyss plain · depth 11,600 m',
  brief:'The main engine is stuttering. The diagnostics panel reports every system as a polynomial, and the repair bot only accepts rates of change.',
  blocks:[
   {log:[['03:14:22','ENGINEER','Coolant flow model: C(x) = 7x³. Bot wants C′(1).']]},
   {stop:{n:1,who:'ENGINEER',q:'What is C′(1) for C(x) = 7x³?',a:['21'],h:['Power rule: bring down the 3 and lower the power.','C′(x) = 21x². Put in x = 1.']}},
   {log:[['03:16:05','ENGINEER','Thrust model: T(x) = 4x³ − 2x² + 5. Need T′(2).']]},
   {evidence:'Exhibit A: thrust curve',graph:{mode:'tan',f:x=>4*x*x*x-2*x*x+5,df:x=>12*x*x-4*x,xr:[-1,2.5],yr:[0,60],at:1,label:'T(x) = 4x³ − 2x² + 5'}},
   {stop:{n:2,who:'ENGINEER',q:'What is T′(2)?',a:['40'],h:['Do each term: 4x³ → 12x², −2x² → −4x, 5 → 0.','T′(x) = 12x² − 4x. Put in x = 2.','12 × 4 − 8 = ?']}},
   {log:[['03:18:40','SONAR','Last line on the panel: pressure seal P(x) = 9. The bot asks for P′(x).']]},
   {stop:{n:3,who:'SONAR',q:'What is P′(x) for P(x) = 9?',a:['0'],h:['9 never changes as x changes.','What is the slope of a horizontal line?']}},
   {gate:{open:'Engine smooth. Full thrust restored.',next:'Abyss File 04 · The Escape Pod: a pod is launched straight up, and you need to know exactly when it stops climbing.'}}]}},

rates:{
 notes:{title:'Motion and rates',lead:'If you know where something is at every moment, the derivative tells you how fast it is moving.',blocks:[
  {def:{term:'Velocity',text:'If h(t) is height, then v(t) = h′(t) is velocity. At the top of a flight v = 0: the object stops rising for an instant before it falls.'}},
  {h:'1. Find the top',p:'This rocket follows h(t) = −5t² + 30t. Slide the point. The velocity (slope) shrinks to zero at the peak, then turns negative.'},
  {graph:{mode:'tan',f:t=>-5*t*t+30*t,df:t=>-10*t+30,slope:true,xr:[0,6],yr:[0,50],at:1,v:'t',fy:'h',sl:'velocity',label:'h(t) = −5t² + 30t'}},
  {check:{q:'A ball follows h(t) = −5t² + 20t. What is its velocity at t = 1?',a:['10','10m/s'],h:['h′(t) = −10t + 20.','−10 + 20 = ?']}},
  {check:{q:'For the same ball, at what time does it reach the top?',a:['2','2s'],h:['At the top the velocity is 0.','Solve −10t + 20 = 0.']}},
  {check:{q:'What is the ball\'s maximum height?',a:['20','20m'],h:['Put the peak time into h(t).','h(2) = −5(4) + 20(2) = ?']}},
  {key:['Velocity = derivative of position.','Top of the flight: set velocity = 0.','Then plug that time back into h(t) for the height.']}]},
 case:{no:'04',title:'The Escape Pod',where:'Abyss plain · depth 11,640 m',
  brief:'GLOOM-7 has rammed the hull. A test pod must be fired upward to check the escape route. The Captain wants three numbers before anyone climbs in.',
  blocks:[
   {log:[['05:51:10','ENGINEER','Pod height above the hatch: h(t) = −5t² + 50t meters.'],['05:51:11','CAPTAIN','How fast is it moving 2 seconds after launch?']]},
   {stop:{n:1,who:'ENGINEER',q:'What is the pod\'s velocity at t = 2, in m/s?',a:['30','30m/s'],h:['Velocity = h′(t). Use the power rule on each term.','h′(t) = −10t + 50.','−20 + 50 = ?']}},
   {evidence:'Exhibit A: pod flight',graph:{mode:'tan',f:t=>-5*t*t+50*t,df:t=>-10*t+50,xr:[0,10],yr:[0,140],at:2,v:'t',fy:'h',sl:'velocity',label:'h(t) = −5t² + 50t'}},
   {stop:{n:2,who:'NAVIGATOR',q:'At what time does the pod stop climbing?',a:['5','5s'],h:['Slide until the tangent is flat. Velocity is 0 there.','Solve −10t + 50 = 0.']}},
   {stop:{n:3,who:'CAPTAIN',q:'How high does the pod get, in meters?',a:['125','125m'],h:['Put the peak time into h(t).','h(5) = −5(25) + 50(5).','−125 + 250 = ?']}},
   {gate:{open:'Escape route confirmed clear.',next:'Abyss File 05 · The Twin Turbines: two turbines feed each other, and the chain rule is the only way to read them.'}}]}},

chain:{
 notes:{title:'Chain and product rules',lead:'Functions inside functions, and functions multiplied together, have their own derivative rules.',blocks:[
  {def:{term:'Two rules',text:'<b>Chain rule:</b> d/dx f(g(x)) = f′(g(x)) · g′(x). Differentiate the outside, keep the inside, then multiply by the inside\'s derivative. <b>Product rule:</b> (u·v)′ = u′v + uv′.'}},
  {h:'1. See the chain',p:'y = (2x − 1)². The inside 2x − 1 changes twice as fast as x, so the slope gets an extra factor of 2: y′ = 2(2x − 1) · 2.'},
  {graph:{mode:'tan',f:x=>(2*x-1)**2,df:x=>4*(2*x-1),slope:true,xr:[-1,2],yr:[-1,10],at:1,label:'y = (2x − 1)²'}},
  {check:{q:'d/dx (5x − 2)² at x = 1. What is it?',a:['30'],h:['Outside: 2(5x − 2). Inside derivative: 5.','y′ = 2(5x − 2) · 5. At x = 1, 5x − 2 = 3.','2 × 3 × 5 = ?']}},
  {check:{q:'Product rule: d/dx [x² · (x + 1)] at x = 1. What is it?',a:['5'],h:['u = x², u′ = 2x. v = x + 1, v′ = 1.','u′v + uv′ = 2x(x + 1) + x². Put in x = 1.']}},
  {check:{q:'d/dx cos(2x) at x = 0. What is it?',a:['0'],h:['d/dx cos(u) = −sin(u) · u′. Here u = 2x, u′ = 2.','y′ = −2 sin(2x). What is sin 0?']}},
  {key:['Chain: outside′(inside) × inside′.','Product: first′ × second + first × second′.','Don\'t forget the inside\'s derivative.']}]},
 case:{no:'05',title:'The Twin Turbines',where:'Thermal vents · depth 11,700 m',
  brief:'RIDDLER-1 is drawing power from the thermal vents through two linked turbines. One feeds the other, so every rate is a chain. Balance them or the system overloads.',
  blocks:[
   {log:[['08:02:31','ENGINEER','Turbine output: P(x) = (3x + 1)². Need P′ at x = 1.']]},
   {evidence:'Exhibit A: turbine output',graph:{mode:'tan',f:x=>(3*x+1)**2,df:x=>6*(3*x+1),xr:[-1,1.5],yr:[-1,32],at:0,label:'P(x) = (3x + 1)²'}},
   {stop:{n:1,who:'ENGINEER',q:'What is P′(1)?',a:['24'],h:['Outside: 2(3x + 1). Inside derivative: 3.','P′(x) = 2(3x + 1) · 3 = 6(3x + 1).','At x = 1: 6 × 4 = ?']}},
   {log:[['08:04:58','ENGINEER','Combined load: L(x) = x · (x + 2). Need L′(3).']]},
   {stop:{n:2,who:'ENGINEER',q:'Using the product rule, what is L′(3)?',a:['8'],h:['u = x, u′ = 1. v = x + 2, v′ = 1.','L′(x) = 1 · (x + 2) + x · 1 = 2x + 2.','At x = 3: 2 × 3 + 2 = ?']}},
   {log:[['08:07:20','SONAR','Vent pulse: V(x) = sin(4x). Need V′(0).']]},
   {stop:{n:3,who:'SONAR',q:'What is V′(0) for V(x) = sin(4x)?',a:['4'],h:['d/dx sin(u) = cos(u) · u′. Here u = 4x.','V′(x) = 4 cos(4x). What is cos 0?']}},
   {gate:{open:'Turbines balanced. Batteries at 100%.',next:'Abyss File 06 · The Supply Drop: a fenced landing zone has to be as big as possible with the fence you have.'}}]}},

opt:{
 notes:{title:'Optimization',lead:'The biggest area, the lowest cost, the highest profit: they all happen where the derivative is zero.',blocks:[
  {def:{term:'The method',text:'1. Write a formula for the thing you want to make biggest or smallest. 2. Take its derivative. 3. Set it to 0 and solve. 4. Plug back in to get the best value.'}},
  {h:'1. Find the peak',p:'24 m of fence makes a rectangle with width x and length 12 − x. Area A(x) = x(12 − x). Slide to find where the tangent is flat.'},
  {graph:{mode:'tan',f:x=>x*(12-x),df:x=>12-2*x,slope:true,xr:[0,12],yr:[0,40],at:2,fy:'A',label:'A(x) = x(12 − x)'}},
  {check:{q:'Which width x gives the biggest area?',a:['6','6m'],h:['A(x) = 12x − x², so A′(x) = 12 − 2x.','Solve 12 − 2x = 0.']}},
  {check:{q:'What is that biggest area, in m²?',a:['36','36m²','36m2'],h:['Plug your x into A(x) = x(12 − x).','6 × 6 = ?']}},
  {check:{q:'Two numbers add to 18. What is the biggest their product can be?',a:['81'],h:['Call them x and 18 − x. Product P = x(18 − x).','P′ = 18 − 2x = 0 gives x = 9. Now find 9 × 9.']}},
  {key:['Write what you want as a function of one variable.','Set the derivative to zero.','Plug back in to get the best value.']}]},
 case:{no:'06',title:'The Supply Drop',where:'Abyss shelf · depth 11,520 m',
  brief:'The surface ship is dropping supplies onto the shelf. The crew has 60 m of laser fence to mark a rectangular landing zone. The bigger the zone, the safer the drop.',
  blocks:[
   {log:[['12:30:00','NAVIGATOR','60 m of fence. Width x, so length 30 − x. Area A(x) = x(30 − x).']]},
   {evidence:'Exhibit A: landing zone area',graph:{mode:'tan',f:x=>x*(30-x),df:x=>30-2*x,xr:[0,30],yr:[0,250],at:4,fy:'A',label:'A(x) = x(30 − x)'}},
   {stop:{n:1,who:'NAVIGATOR',q:'Which width x makes the area biggest?',a:['15','15m'],h:['A(x) = 30x − x². Find A′(x).','A′(x) = 30 − 2x. Set it to 0.']}},
   {stop:{n:2,who:'NAVIGATOR',q:'What is the maximum area, in m²?',a:['225','225m²','225m2'],h:['Plug x = 15 into A(x) = x(30 − x).','15 × 15 = ?']}},
   {log:[['12:34:12','COMMS','The ship sells spare parts too. Profit P(x) = −2x² + 80x for x crates.']]},
   {stop:{n:3,who:'COMMS',q:'How many crates x give the most profit?',a:['20'],h:['P′(x) = −4x + 80.','Solve −4x + 80 = 0.']}},
   {gate:{open:'Supplies landed safely in the zone.',next:'Abyss File 07 · The Fuel Trace: the fuel gauge broke, but the burn rate was logged. Area under the curve will tell you how much was used.'}}]}},

integral:{
 notes:{title:'Area under a curve',lead:'Add up a rate over time and you get a total. On a graph, that total is the area under the curve.',blocks:[
  {def:{term:'Definite integral',text:'∫<sub>a</sub><sup>b</sup> f(x) dx is the area under f from x = a to x = b. You can estimate it with thin rectangles (a <b>Riemann sum</b>). More rectangles get closer to the exact area.'}},
  {h:'1. Rectangles',p:'Here is f(x) = x from 0 to 4. Add more rectangles and watch the estimate settle.'},
  {graph:{mode:'area',f:x=>x,a:0,b:4,n:2,xr:[0,5],yr:[0,5],label:'f(x) = x, from 0 to 4'}},
  {check:{q:'What is the exact area ∫₀⁴ x dx? (Hint: the shape is a triangle.)',a:['8'],h:['The region is a triangle with base 4 and height 4.','Area of a triangle = ½ × base × height.']}},
  {check:{q:'A pump runs at a steady 3 L per minute from t = 1 to t = 6. How many liters in total?',a:['15','15l'],h:['A constant rate gives a rectangle under the graph.','Width 6 − 1 = 5 minutes, height 3.']}},
  {h:'2. Why area = total',p:'If speed is 2t m/s, a thin slice of time Δt covers about 2t × Δt meters, which is the area of a thin rectangle. Adding all the slices gives the distance.'},
  {check:{q:'Speed v(t) = 2t m/s. How far do you travel from t = 0 to t = 3?',a:['9','9m'],h:['The area under v(t) = 2t from 0 to 3 is a triangle.','Base 3, height 2 × 3 = 6. Find ½ × 3 × 6.']}},
  {key:['Integral = area under the curve = total.','Riemann sums estimate it; more rectangles → better.','Simple shapes (rectangles, triangles) give exact answers.']}]},
 case:{no:'07',title:'The Fuel Trace',where:'Abyss shelf · depth 11,480 m',
  brief:'The fuel gauge cracked when GLOOM-7 hit us. The burn-rate log survived. Total fuel used is the area under the burn-rate curve. Is there enough to reach the surface?',
  blocks:[
   {log:[['14:10:00','ENGINEER','Burn rate during the climb: r(t) = 2t liters per minute, from t = 0 to t = 6.']]},
   {evidence:'Exhibit A: burn rate (estimate with rectangles)',graph:{mode:'area',f:t=>2*t,a:0,b:6,n:3,xr:[0,7],yr:[0,14],v:'t',label:'r(t) = 2t'}},
   {stop:{n:1,who:'ENGINEER',q:'How many liters were burned from t = 0 to t = 6?',a:['36','36l'],h:['The area under r(t) = 2t is a triangle.','Base 6, height r(6) = 12.','½ × 6 × 12 = ?']}},
   {log:[['14:13:30','ENGINEER','Then cruise at a steady 5 L/min for 8 minutes.']]},
   {stop:{n:2,who:'ENGINEER',q:'How many liters did the cruise use?',a:['40','40l'],h:['A steady rate gives a rectangle under the graph.','5 × 8 = ?']}},
   {log:[['14:15:44','SONAR','Auxiliary pump flow was x² L/min from x = 0 to 3. Nobody has the formula for that area yet.']]},
   {evidence:'Exhibit B: auxiliary flow',graph:{mode:'area',f:x=>x*x,a:0,b:3,n:2,xr:[0,3.5],yr:[0,10],label:'f(x) = x², from 0 to 3'}},
   {stop:{n:3,who:'SONAR',q:'Push the rectangles up to 40. What whole number is ∫₀³ x² dx closing in on?',a:['9'],h:['Slide the rectangle count to the maximum and read the total.','The estimate is just under a whole number. Which one?']}},
   {gate:{open:'Fuel check passed: enough to surface.',next:'Abyss File 08 · The Final Seal: the last door needs exact areas, and estimates will not do. Antiderivatives are the key.'}}]}},

anti:{
 notes:{title:'Antiderivatives and the Fundamental Theorem',lead:'Integration undoes differentiation, and that turns area problems into quick subtraction.',blocks:[
  {def:{term:'Fundamental Theorem of Calculus',text:'If F′(x) = f(x), then ∫<sub>a</sub><sup>b</sup> f(x) dx = F(b) − F(a). The power rule backwards: ∫ xⁿ dx = xⁿ⁺¹ ÷ (n + 1) + C.'}},
  {h:'1. Estimate vs exact',p:'f(x) = 3x² from 0 to 2. An antiderivative is F(x) = x³, so the exact area is F(2) − F(0). Compare that with what the rectangles say.'},
  {graph:{mode:'area',f:x=>3*x*x,a:0,b:2,n:2,xr:[0,2.5],yr:[0,13],label:'f(x) = 3x², from 0 to 2'}},
  {check:{q:'What is ∫₀³ x² dx exactly?',a:['9'],h:['An antiderivative of x² is x³ ÷ 3.','F(3) − F(0) = 27 ÷ 3 − 0.']}},
  {check:{q:'What is ∫₁² 4x³ dx?',a:['15'],h:['An antiderivative of 4x³ is x⁴.','F(2) − F(1) = 16 − 1.']}},
  {h:'2. Check by differentiating',p:'You can always check an antiderivative: take its derivative and you should get back the function you started with.'},
  {check:{q:'What is ∫₀² (2x + 1) dx?',a:['6'],h:['Antiderivative: x² + x.','F(2) − F(0) = (4 + 2) − 0.']}},
  {key:['∫ xⁿ dx = xⁿ⁺¹ ÷ (n + 1) + C.','∫ₐᵇ f dx = F(b) − F(a).','Check by differentiating your F.']}]},
 case:{no:'08',title:'The Final Seal',where:'Surface lock · depth 120 m',
  brief:'RIDDLER-1 has climbed out of the abyss. One pressure seal stands between the crew and the surface. It only opens for exact integrals. Estimates will be rejected.',
  blocks:[
   {log:[['19:59:50','ENGINEER','Seal panel 1: ∫₀² 4x³ dx.'],['19:59:51','CAPTAIN','Exact value only. This is the last door.']]},
   {stop:{n:1,who:'ENGINEER',q:'What is ∫₀² 4x³ dx?',a:['16'],h:['An antiderivative of 4x³ is x⁴. Check: d/dx x⁴ = 4x³.','F(2) − F(0) = 2⁴ − 0.']}},
   {log:[['20:01:12','NAVIGATOR','Panel 2: ∫₁³ 2x dx.']]},
   {evidence:'Exhibit A: panel 2 region',graph:{mode:'area',f:x=>2*x,a:1,b:3,n:2,xr:[0,3.5],yr:[0,7],label:'f(x) = 2x, from 1 to 3'}},
   {stop:{n:2,who:'NAVIGATOR',q:'What is ∫₁³ 2x dx?',a:['8'],h:['An antiderivative of 2x is x².','F(3) − F(1) = 9 − 1.']}},
   {log:[['20:02:40','SONAR','Panel 3: ∫₀¹ (6x² + 2) dx. Then we are out.']]},
   {stop:{n:3,who:'SONAR',q:'What is ∫₀¹ (6x² + 2) dx?',a:['4'],h:['Do each term: 6x² → 2x³, and 2 → 2x.','F(x) = 2x³ + 2x. Find F(1) − F(0).']}},
   {gate:{open:'Seal open. RIDDLER-1 breaks the surface into daylight.',next:'Case closed. You have finished The Abyss Files, from limits to the Fundamental Theorem of Calculus.'}}]}}
});
