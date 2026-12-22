const FIELDS = ["college","course","year","semester","branch","section"];
const NA = "Not applicable";
let records = [];

const $ = id => document.getElementById(id);
const unique = values => [...new Set(values.filter(v => v !== undefined && v !== null && String(v).trim() !== ""))];

function getSelect(field){ return $(field); }
function selectedValue(field){ return getSelect(field).value; }
function addOption(select,value,label=value){
  const option=document.createElement("option"); option.value=value; option.textContent=label; select.appendChild(option);
}
function resetSelect(field,placeholder,disabled=true){
  const select=getSelect(field); select.innerHTML="";
  addOption(select,"",placeholder); select.disabled=disabled;
}
function fillSelect(field,values,placeholder,includeNA=true){
  const select=getSelect(field); resetSelect(field,placeholder,false);
  unique(values).sort((a,b)=>String(a).localeCompare(String(b),undefined,{numeric:true})).forEach(v=>addOption(select,v));
  if(includeNA) addOption(select,NA,NA);
}
function rowsMatchingBefore(index){
  return records.filter(row=>{
    for(let i=0;i<index;i++){
      const field=FIELDS[i], value=getSelect(field).value;
      if(!value) continue;
      if(value===NA){ if(String(row[field]||"").trim()!=="") return false; }
      else if(String(row[field]||"")!==value) return false;
    }
    return true;
  });
}
function refreshFrom(index){
  for(let i=index;i<FIELDS.length;i++){
    const field=FIELDS[i], select=getSelect(field);
    const placeholder="Select "+field;
    const matches=rowsMatchingBefore(i);
    const values=matches.map(r=>r[field]);
    fillSelect(field,values,placeholder,field!=="college");
  }
}
function onFieldChange(index){
  for(let i=index+1;i<FIELDS.length;i++) resetSelect(FIELDS[i],"Select "+FIELDS[i],true);
  if(index+1<FIELDS.length) refreshFrom(index+1);
}
async function loadOptions(){
  const response=await fetch("/options.json",{cache:"no-store"});
  if(!response.ok) throw new Error("Could not load college options.");
  const data=await response.json(); records=data.records||[];
  if(!records.length) throw new Error("No academic options found.");
  fillSelect("college",records.map(r=>r.college),"Select college",false);
  FIELDS.forEach((field,index)=>getSelect(field).addEventListener("change",()=>onFieldChange(index)));
}
function validate(){
  const required=["name","rollNo","mobile","email","gender"];
  for(const id of required) if(!$(id).value.trim()) throw new Error("Please complete all personal details.");
  if(!/^[6-9][0-9]{9}$/.test($("mobile").value.trim())) throw new Error("Enter a valid 10-digit Indian mobile number.");
  if(!$("email").checkValidity()) throw new Error("Enter a valid email address.");
  for(const field of FIELDS){
    const value=getSelect(field).value;
    if(!value) throw new Error("Please select "+field+".");
  }
}
function formData(){
  return {
    name:$("name").value.trim(), rollNo:$("rollNo").value.trim(),
    mobile:$("mobile").value.trim(), email:$("email").value.trim(),
    gender:$("gender").value,
    college:selectedValue("college"), course:selectedValue("course"),
    year:selectedValue("year"), semester:selectedValue("semester"),
    branch:selectedValue("branch"), section:selectedValue("section")
  };
}
$("registrationForm").addEventListener("submit",async event=>{
  event.preventDefault();
  const button=$("submitButton"), message=$("message");
  message.textContent=""; message.className="";
  try{
    validate(); button.disabled=true; button.textContent="Submitting...";
    const response=await fetch("/api/register",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(formData())});
    const result=await response.json();
    if(!response.ok) throw new Error(result.error||"Registration failed. Please try again.");
    message.textContent="Registration submitted successfully."; message.className="success";
    $("registrationForm").reset();
    FIELDS.forEach((field,i)=>{if(i>0) resetSelect(field,"Select "+field,true);});
  }catch(error){message.textContent=error.message;message.className="error";}
  finally{button.disabled=false;button.textContent="Submit Registration";}
});
loadOptions().catch(error=>{$("message").textContent=error.message;$("message").className="error";});
