// Embedded model — fallback used if /model.json can't be fetched.
// Identical to public/model.json; the app prefers the fetched copy so retraining
// only requires replacing public/model.json (no code change).
export const EMBEDDED_MODEL = {"feature_order":["Age","Sex","HighChol","CholCheck","BMI","Smoker","PhysActivity","Fruits","Veggies","HvyAlcoholConsump","GenHlth","MentHlth","PhysHlth","DiffWalk"],"feature_meta":{"Age":{"type":"ordinal","label":"Age group","min":1,"max":13},"Sex":{"type":"binary","label":"Sex","options":{"0":"Female","1":"Male"}},"HighChol":{"type":"binary","label":"High cholesterol?","options":{"0":"No","1":"Yes"}},"CholCheck":{"type":"binary","label":"Cholesterol checked in last 5 yrs?","options":{"0":"No","1":"Yes"}},"BMI":{"type":"numeric","label":"BMI","min":12,"max":60},"Smoker":{"type":"binary","label":"Smoked 100+ cigarettes in life?","options":{"0":"No","1":"Yes"}},"PhysActivity":{"type":"binary","label":"Physical activity in last 30 days?","options":{"0":"No","1":"Yes"}},"Fruits":{"type":"binary","label":"Eat fruit daily?","options":{"0":"No","1":"Yes"}},"Veggies":{"type":"binary","label":"Eat vegetables daily?","options":{"0":"No","1":"Yes"}},"HvyAlcoholConsump":{"type":"binary","label":"Heavy alcohol use?","options":{"0":"No","1":"Yes"}},"GenHlth":{"type":"ordinal","label":"General health","min":1,"max":5},"MentHlth":{"type":"numeric","label":"Days of poor mental health in the last 30 days (stress, depression, emotional problems)","min":0,"max":30},"PhysHlth":{"type":"numeric","label":"Days of poor physical health in the last 30 days (physical illness or injury)","min":0,"max":30},"DiffWalk":{"type":"binary","label":"Difficulty walking / stairs?","options":{"0":"No","1":"Yes"}}},"scaler_mean":[8.535044076054419,0.4485228844526105,0.5347137637028014,0.9714692706290385,30.273416049051384,0.49119511137719607,0.6680360866244142,0.582898077995004,0.7640537583352257,0.048679782819628814,2.938685769731002,4.334750923842359,6.645905159066042,0.28749561303908006],"scaler_scale":[2.875185447550947,0.49734304717661504,0.4987934989648382,0.1664834131453412,7.423760576665886,0.49992246792511735,0.47091811771469616,0.49308002257720224,0.42458875716278943,0.21519772667075876,1.117213348846491,8.603783085275563,10.461894617464766,0.45259461499487996],"coef":[0.6361272877518398,0.09507375335803422,0.40226197129211877,0.13994317291638533,0.47677196724116233,0.002234585509822173,-0.026546576056932617,-0.02042170267829537,-0.0500128371856102,0.039206433671677574,0.40898655529028805,0.009431078146348078,-0.021350915082397143,0.12029869544773146],"intercept":0.36873093955806924,"threshold":0.5,"metrics":{"accuracy":0.721,"roc_auc":0.775},"trained_on":"CDC BRFSS survey (HighBP label); blood-pressure readings excluded — risk from self-reported factors"};

// Readable labels for the two ordinal scales (BRFSS coding)
export const AGE_LABELS = {1:"18 – 24",2:"25 – 29",3:"30 – 34",4:"35 – 39",5:"40 – 44",6:"45 – 49",7:"50 – 54",8:"55 – 59",9:"60 – 64",10:"65 – 69",11:"70 – 74",12:"75 – 79",13:"80 or older"};
export const GENHLTH_LABELS = {1:"Excellent",2:"Very good",3:"Good",4:"Fair",5:"Poor"};

export const GROUPS = [
  { label: "About you", keys: ["Age","Sex","BMI"] },
  { label: "Health",    keys: ["GenHlth","HighChol","CholCheck","DiffWalk","MentHlth","PhysHlth"] },
  { label: "Lifestyle", keys: ["Smoker","PhysActivity","Fruits","Veggies","HvyAlcoholConsump"] },
];

export const DEFAULTS = {Age:6,Sex:0,HighChol:0,CholCheck:1,BMI:25,Smoker:0,PhysActivity:1,Fruits:1,Veggies:1,HvyAlcoholConsump:0,GenHlth:2,MentHlth:0,PhysHlth:0,DiffWalk:0};

// Inference — mathematically identical to the Python training pipeline.
export function predict(model, raw) {
  const f = model.feature_order;
  const std = f.map((name, i) => ((+raw[name]) - model.scaler_mean[i]) / model.scaler_scale[i]);
  let z = model.intercept;
  for (let i = 0; i < f.length; i++) z += model.coef[i] * std[i];
  const prob = 1 / (1 + Math.exp(-z));
  const contrib = f.map((name, i) => ({
    name,
    label: (model.feature_meta[name] || {}).label || name,
    v: model.coef[i] * std[i],
  }));
  return { prob, contrib };
}

export function band(p) {
  if (p < 0.35) return { key: "low",  color: "var(--low)",  word: "Lower likelihood" };
  if (p < 0.60) return { key: "mid",  color: "var(--mid)",  word: "Moderate likelihood" };
  return { key: "high", color: "var(--high)", word: "Higher likelihood" };
}
