const { google } = require("googleapis");

const SPREADSHEET_ID = process.env.GOOGLE_SHEET_ID || "1aWm9m03xpZJlCjVa3Ad8zWemd4u2WJyAQkKWZYi2e0w";
const SHEET_NAME = process.env.GOOGLE_WORKSHEET || "Responses";
const HEADERS = ["Timestamp","Name","Roll No","Mobile Number","Email ID","Gender","College","Course","Year","Semester","Branch","Section"];

function normalizePrivateKey(value="") {
  return value.trim().replace(/^["']|["']$/g,"").replace(/\\n/g,"\n");
}
function clean(value){ return String(value ?? "").trim(); }
function validEmail(value){ return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value); }

module.exports = async (req,res) => {
  res.setHeader("Access-Control-Allow-Origin","*");
  res.setHeader("Access-Control-Allow-Methods","POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers","Content-Type");
  if(req.method==="OPTIONS") return res.status(200).end();
  if(req.method!=="POST") return res.status(405).json({error:"Method not allowed."});

  try{
    const clientEmail=process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
    const privateKey=normalizePrivateKey(process.env.GOOGLE_PRIVATE_KEY||"");
    if(!SPREADSHEET_ID || !clientEmail || !privateKey) {
      return res.status(500).json({error:"Google Sheets environment variables are missing. Check GOOGLE_SHEET_ID, GOOGLE_SERVICE_ACCOUNT_EMAIL and GOOGLE_PRIVATE_KEY in Vercel."});
    }
    const body=req.body||{};
    const fields=["name","rollNo","mobile","email","gender","college","course","year","semester","branch","section"];
    for(const field of fields) if(!clean(body[field])) return res.status(400).json({error:`Missing required field: ${field}`});
    if(!/^[6-9][0-9]{9}$/.test(clean(body.mobile))) return res.status(400).json({error:"Invalid mobile number."});
    if(!validEmail(clean(body.email))) return res.status(400).json({error:"Invalid email address."});

    const auth=new google.auth.JWT({
      email:clientEmail, key:privateKey,
      scopes:["https://www.googleapis.com/auth/spreadsheets"]
    });
    const sheets=google.sheets({version:"v4",auth});
    const metadata=await sheets.spreadsheets.get({spreadsheetId:SPREADSHEET_ID});
    const sheetExists=(metadata.data.sheets||[]).some(s=>s.properties.title===SHEET_NAME);
    if(!sheetExists) return res.status(400).json({error:`Create a tab named "${SHEET_NAME}" in the new spreadsheet.`});

    const headerResult=await sheets.spreadsheets.values.get({
      spreadsheetId:SPREADSHEET_ID,range:`'${SHEET_NAME}'!A1:L1`
    });
    const existing=headerResult.data.values?.[0]||[];
    if(existing.length===0){
      await sheets.spreadsheets.values.update({
        spreadsheetId:SPREADSHEET_ID,range:`'${SHEET_NAME}'!A1:L1`,
        valueInputOption:"RAW",requestBody:{values:[HEADERS]}
      });
    } else if(HEADERS.some((h,i)=>existing[i]!==h)){
      return res.status(400).json({error:"The Responses tab headers do not match the required 12-column format. Please correct row 1."});
    }

    const values=[[
      new Date().toISOString(),clean(body.name),clean(body.rollNo),
      clean(body.mobile),clean(body.email),clean(body.gender),
      clean(body.college),clean(body.course),clean(body.year),
      clean(body.semester),clean(body.branch),clean(body.section)
    ]];
    await sheets.spreadsheets.values.append({
      spreadsheetId:SPREADSHEET_ID,range:`'${SHEET_NAME}'!A:L`,
      valueInputOption:"USER_ENTERED",insertDataOption:"INSERT_ROWS",
      requestBody:{values}
    });
    return res.status(200).json({success:true,message:"Registration saved."});
  }catch(error){
    console.error("Registration error:",error);
    return res.status(500).json({error:"Unable to save registration. Check Vercel function logs and spreadsheet sharing permissions."});
  }
};