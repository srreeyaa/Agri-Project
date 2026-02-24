import axios from "axios";
import * as cheerio from "cheerio";
import pool from "../db/index.js";

const VEG_URL = "https://vegetablemarketprice.com/market/kerala/today";
const FRUIT_URL = "https://vegetablemarketprice.com/fruits/kerala/today";

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function findPriceInHtml(html, produceName) {
  const $ = cheerio.load(html);
  const text = $.text().replace(/\s+/g, " ");

  const pattern = new RegExp(
    `${escapeRegex(produceName.trim())}\\s*₹\\s*([0-9]+(?:\\.[0-9]+)?)`,
    "i"
  );

  const match = text.match(pattern);
  if (!match) return null;

  const price = Number(match[1]);
  return Number.isFinite(price) ? price : null;
}

export async function getAndStoreMarketPrice(produce_id , produceName){
    const existing = await pool.query(`SELECT market_price from price_history WHERE produce_id = $1 and 
     date = CURRENT_DATE`,[produce_id]);

    if(existing.rowCount > 0){
        return existing.rows[0].market_price;
    }

    const price = await getCurrentMarketPrice(produceName);
    if(price == null ) return null;

    await pool.query(
        `INSERT INTO price_history (produce_id , market_price) 
          VALUES ($1,$2)`,[produce_id , price]
    );
    return price;

}

async function fetchHtml(url) {
  const resp = await axios.get(url, { timeout: 10000 });
  return resp.data;
}

export async function getCurrentMarketPrice(produceName) {
  const vegHtml = await fetchHtml(VEG_URL);
  const vegPrice = findPriceInHtml(vegHtml, produceName);
  if (vegPrice !== null) return vegPrice ;

  const fruitHtml = await fetchHtml(FRUIT_URL);
  const fruitPrice = findPriceInHtml(fruitHtml, produceName);
  if (fruitPrice !== null) return fruitPrice;

  return null;
}
//
// const result =  await getCurrentMarketPrice("Potato")
// console.log(result)