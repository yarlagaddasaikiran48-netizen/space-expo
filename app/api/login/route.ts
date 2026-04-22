import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";

const DB_USERNAME = process.env.DB_USERNAME;
const DB_PASSWORD = process.env.DB_PASSWORD;
const JWT_SECRET = process.env.JWT_SECRET;

export async function POST(req: NextRequest) {
  let email, password;


  try {
    const body = await req.json();
    email = body.email;
    password = body.password;
    // Debug log
    console.log("LOGIN_ATTEMPT", { email, password });
  } catch (err) {
    console.error("LOGIN_BODY_PARSE_ERROR", err);
    return NextResponse.json({ error: "Malformed request body" }, { status: 400 });
  }

  if (!email || !password) {
    console.warn("LOGIN_MISSING_CREDENTIALS", { email, password });
    return NextResponse.json({ error: "Missing credentials" }, { status: 400 });
  }

  if (email !== DB_USERNAME || password !== DB_PASSWORD) {
    console.warn("LOGIN_INVALID_CREDENTIALS", { email, password, DB_USERNAME, DB_PASSWORD });
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  const token = jwt.sign({ email, role: "admin" }, JWT_SECRET, { expiresIn: "2h" });
  console.log("LOGIN_SUCCESS", { email });
  return NextResponse.json({ token }, { status: 200 });
}
