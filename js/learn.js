/* MECHAKX Learn cards: a detailed "What is this lab for?" guide on each lab page. Needs app.js and the lab files. */
(()=>{'use strict';
const T={
fuel:{n:'Liquid Fuel Lab',p:'Finds three basic properties of a fuel: density (mass per volume), specific gravity (density compared with water) and viscosity (how easily it flows). Together they tell you what the fuel is and whether it is fit to use.',
w:'Fuel suppliers, power plants and ship engineers check these values to grade a fuel, detect mixing with a cheaper liquid, and size pumps and injectors.',
e:'41.6 g of diesel fills 50 mL. ρ = 41.6 g ÷ 50 mL = 0.832 g/mL = 832 kg/m³. Water at 15 °C is 999.1 kg/m³, so SG = 832 ÷ 999.1 = 0.833.',
r:'Green results are close to the typical value for that fuel. Amber or red means the sample is different: wrong fuel, contamination, or a typing mistake.',
m:'Mixing up g and kg, forgetting that density changes with temperature, and confusing dynamic viscosity (μ) with kinematic viscosity (ν).'},
visc:{n:'Viscosity Lab',p:'Measures kinematic viscosity the way a real lab does: time how long the fuel takes to drain between two marks of a capillary tube, then use ν = C × t.',
w:'Lubricating oil and fuel are graded by viscosity (ASTM D445). Too thin and an engine bearing loses its oil film. Too thick and the pump wastes power or the engine is hard to start in the cold.',
e:'Tube constant C = 0.01 mm²/s² and the meniscus takes 300 s. ν = 0.01 × 300 = 3 mm²/s. With ρ = 832 kg/m³, μ = ν × ρ = 3 × 832 ÷ 1000 = 2.50 mPa·s.',
r:'Run at least 3 trials. A spread under about 2% means good technique. Raise the bath temperature and the time drops, because warm liquid flows faster.',
m:'Starting the timer late, stopping at the wrong mark, and reading a trial that was disturbed. Always repeat and average.'},
flash:{n:'Flash & Fire Point Lab',p:'Finds the lowest temperature at which a fuel gives off enough vapor to flash when a flame passes over it (flash point), and the higher temperature where it keeps burning (fire point).',
w:'This is a safety number. It decides how a fuel may be stored, shipped and labelled. Diesel can sit in a warm shed. Gasoline cannot, because its flash point is far below room temperature.',
e:'You observe a flash at 62.0 °C while the barometer reads 99.3 kPa. Corrected flash point = 62.0 + 0.25 × (101.3 − 99.3) = 62.5 °C.',
r:'Compare your corrected value with the model value. A heating rate of 5 to 6 °C/min is standard. Faster heating makes the thermometer lag and you read high.',
m:'Skipping the ice-point check of the thermometer, heating too fast, and dipping the flame too rarely so you pass the true flash point.'},
cold:{n:'Cloud & Pour Point Lab',p:'Studies fuel in the cold. The cloud point is where wax first makes the fuel hazy. The pour point is the lowest temperature where the fuel still flows.',
w:'Diesel that clouds can block fuel filters, and diesel that stops pouring cannot reach the engine. Fuel for cold regions or high altitude is chosen with these two numbers.',
e:'The jar still flows at −12 °C and no longer moves at −15 °C. The pour point is reported 3 °C above the stop temperature: −15 + 3 = −12 °C.',
r:'Cloud point is always warmer than pour point. If your marked cloud point is early or late, the app tells you how far off you were from the model.',
m:'Tilting the jar too often (it warms the sample), marking the haze too early, and forgetting to add 3 °C for the pour point.'},
drop:{n:'Grease Drop Point',p:'Heats a grease slowly until the first drop falls from the cup. That temperature is the dropping point.',
w:'It tells you when a grease stops holding its oil. Engineers use it to compare greases for hot bearings, wheel hubs and motors.',
e:'Start at 25 °C and heat at 5 °C/min. The first drop falls at 195 °C, so the test took (195 − 25) ÷ 5 = 34 minutes.',
r:'The dropping point is not the working temperature. A grease must be used well below it. Compare different thickeners such as lithium, calcium and polyurea.',
m:'Treating the dropping point as the safe operating limit, and heating too fast, which gives a falsely high result.'},
hard:{n:'Grease Hardness',p:'Drops a standard cone into grease and measures how deep it sinks in tenths of a millimetre. The depth gives the NLGI grade, from 000 (very soft) to 6 (very hard).',
w:'Grease for a centralized pump must be soft enough to flow. Grease for a vertical shaft must be firm enough to stay put. NLGI 2 is the common general-purpose choice.',
e:'Three trials give 278, 281 and 283. Average = 280.7 (0.1 mm), which falls in 265 to 295, so the grease is NLGI 2.',
r:'Higher penetration means softer grease. The matching row of the NLGI table lights up. Worked grease is the standard condition.',
m:'Testing unworked grease, changing the temperature (25 °C is standard), and using only one trial.'},
eng:{n:'Engine Test Bench',p:'Runs a single-cylinder engine on a brake dynamometer. You change the load, record test points and build the power, torque and fuel-consumption curves.',
w:'Engine makers and fuel researchers use these curves to find the best operating speed and to compare diesel, biodiesel and kerosene.',
e:'At 2200 rpm the brake reads 18 N·m. P = 2π × 2200 × 18 ÷ 60 = 4.15 kW. If the engine burns 1.15 kg/h, BSFC = 1150 g/h ÷ 4.15 kW = 277 g/kWh.',
r:'The lowest BSFC is the most economical point. If coolant goes above 105 °C, lower the load or switch the radiator fan on.',
m:'Recording while the speed is still changing, using too few points (take 5 or more), and overloading the engine until it stalls.'},
calc:{n:'Engineering Calculator',p:'Solves common lab problems in the format teachers expect: Given, Required, Formula, Solution and Final answer, with units converted to SI automatically.',
w:'Use it to check your hand calculations and to practice setting out a solution before an exam or a lab report.',
e:'Percentage error with experimental 830 and theoretical 832: |830 − 832| ÷ 832 × 100 = 0.24%.',
r:'Copy the solution into your report. Always solve by hand first, then use the calculator to check yourself.',
m:'Entering mass in g when kg is selected. Check the unit box beside each value.'},
ana:{n:'Data Analysis',p:'Turns repeated measurements into a result you can defend: mean, standard deviation, uncertainty, outliers, percentage error and a straight-line trend.',
w:'Every lab report needs a statement of how reliable the number is. This page gives you that in seconds.',
e:'Values 831.2, 833.5, 832.0 and 830.8 give mean ≈ 831.9, sample standard deviation s ≈ 1.19 and standard uncertainty u = s ÷ √4 ≈ 0.60.',
r:'Report the result as mean ± expanded uncertainty. A small relative SD means your trials agree with each other.',
m:'Averaging a clear outlier without checking it, and using only two values.'}};
const sec=[['p','Purpose'],['w','Why engineers care'],['e','Worked example'],['r','How to read your results'],['m','Common mistakes']];
const KEY='mlp_ln',seen=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){return{}}};
const og=go;go=function(k){og(k);const t=T[k];if(!t)return;const sn=seen(),first=!sn[k];
$('#view').insertAdjacentHTML('afterbegin',`<section class="learn${first?' open':''}"><button type="button" class="lh" aria-expanded="${first}"><span class="lq">?</span><b>What is the ${t.n} for?</b><i aria-hidden="true">▾</i></button><div class="lbx"><div class="lbi">${sec.map(([a,b],i)=>`<div class="ls" style="--i:${i}"><small>${b}</small><p>${t[a]}</p></div>`).join('')}</div></div></section>`);
const e=$('#view .learn'),b=$('.lh',e);b.onclick=()=>{const o=e.classList.toggle('open');b.setAttribute('aria-expanded',o)};
if(first){sn[k]=1;try{localStorage.setItem(KEY,JSON.stringify(sn))}catch(x){}}};
})();
