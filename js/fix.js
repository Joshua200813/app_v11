/* MECHAKX fixes: guided steps, formula library, graph support and version label for the newer labs. Needs all lab files. */
(()=>{'use strict';
Object.assign(STEPS,{
flash:['Choose the fuel and set the heater to 5–6 °C/min.','Do the ice-point check, then enter the thermometer correction.','Start heating. Dip the test flame about every 2 °C near the expected flash point.','Note the flash point, keep heating and find the fire point.','Check the pressure correction, then save.'],
cold:['Choose the fuel and start cooling the jar.','Watch for the first haze and press Mark cloud point.','Tilt the jar at every 3 °C.','When it stops moving for 5 s, press Record pour point (last flowing temperature + 3 °C).','Save the experiment.'],
visc:['Choose the fuel, bath temperature and tube constant C.','Release the sample.','Press Start timer at the upper mark and Stop timer at the lower mark.','Repeat for at least 3 trials and compare the spread.','Read ν = C × mean time, then save.'],
eng:['Choose the fuel and keep the radiator fan on.','Start the engine and let it warm up.','Set throttle to 100% and raise the load in steps.','At each step wait for the speed to settle, then Record test point (5 points or more).','Study the power, torque and BSFC curves, then save.']});
FL.push(['Kinematic viscosity (capillary)','ν = C × t','C tube constant (mm²/s²), t efflux time (s)','mm²/s','C = 0.01, t = 300 s → ν = 3 mm²/s','Viscometer tests (ASTM D445)'],
['Flash point pressure correction','C = observed + 0.25 (101.3 − P)','P barometric pressure (kPa)','°C','Observed 62.0 °C at 99.3 kPa → 62.5 °C','Closed-cup flash point (ASTM D93)'],
['Brake power','P = 2π N T / 60','N speed (rpm), T torque (N·m)','W','2200 rpm, 18 N·m → 4.15 kW','Engine tests'],
['Brake specific fuel consumption','BSFC = ṁ_f / P','ṁ_f fuel flow (g/h), P power (kW)','g/kWh','1.15 kg/h at 4.2 kW → 274 g/kWh','Engine efficiency'],
['Brake thermal efficiency','η = P / (ṁ_f · LHV)','LHV lower heating value (MJ/kg)','–','4.2 kW, 1.15 kg/h, 42.5 MJ/kg → 31%','Engine efficiency']);
GQ.flash=['Temperature vs time (flash point)','flash','pts','Time (min)','Temperature (°C)'];GQ.eng=['Power vs speed (engine)','eng','pw','Speed (rpm)','Power (kW)'];
const si=V.set.i;V.set.i=()=>{si();$$('p').forEach(p=>{if(/^Version 1\.0/.test(p.textContent)&&p.firstChild)p.firstChild.textContent='Version 11 · '})};
})();
