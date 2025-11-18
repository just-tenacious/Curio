const { ObjectId } = require("mongodb");
const { client, DB_NAME } = require("../config/db");

const COLLECTION = "recommendation_detail";
const MASTER_COLLECTION = "recommendation_master";

async function recommendationDetailRoutes(req, res, data, url) {
  const db = client.db(DB_NAME);
  const collection = db.collection(COLLECTION);

  try {
    // CREATE: POST /recommendation-details
    if (req.method === "POST" && url === "/recommendation-details") {
      // fetch master info by recommendationId
      if (!data.recommendationId) {
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "recommendationId is required" }));
        return true;
      }

      const master = await db.collection(MASTER_COLLECTION).findOne({
        _id: ObjectId(data.recommendationId)
      });

      if (!master) {
        res.writeHead(404, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Master recommendation not found" }));
        return true;
      }

      // merge master info into detail
      const detailDoc = {
        ...data,
        masterTitle: master.title,
        masterDesc: master.desc,
        masterIcon: master.icon,
        created_at: new Date(),
        updated_at: new Date()
      };

      const result = await collection.insertOne(detailDoc);
      res.writeHead(201, { "Content-Type": "application/json" });
      res.end(JSON.stringify(result.ops[0]));
      return true;
    }

    // UPDATE: PUT /recommendation-details/:id
    if (req.method === "PUT" && url.startsWith("/recommendation-details/")) {
      const id = url.split("/")[2];

      let updateDoc = { ...data, updated_at: new Date() };

      // if recommendationId is being updated, fetch master info again
      if (data.recommendationId) {
        const master = await db.collection(MASTER_COLLECTION).findOne({
          _id: ObjectId(data.recommendationId)
        });
        if (!master) {
          res.writeHead(404, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ error: "Master recommendation not found" }));
          return true;
        }
        updateDoc.masterTitle = master.title;
        updateDoc.masterDesc = master.desc;
        updateDoc.masterIcon = master.icon;
      }

      const updated = await collection.findOneAndUpdate(
        { _id: ObjectId(id) },
        { $set: updateDoc },
        { returnDocument: "after" }
      );

      if (!updated.value) {
        res.writeHead(404, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Detail not found" }));
        return true;
      }

      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify(updated.value));
      return true;
    }

    // READ ALL: GET /recommendation-details
    if (req.method === "GET" && url === "/recommendation-details") {
      const details = await collection.find({}).toArray();
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify(details));
      return true;
    }

    // READ ONE: GET /recommendation-details/:id
    if (req.method === "GET" && url.startsWith("/recommendation-details/")) {
      const id = url.split("/")[2];
      const detail = await collection.findOne({ _id: ObjectId(id) });
      if (!detail) {
        res.writeHead(404, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Detail not found" }));
        return true;
      }
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify(detail));
      return true;
    }

    // DELETE: DELETE /recommendation-details/:id
    if (req.method === "DELETE" && url.startsWith("/recommendation-details/")) {
      const id = url.split("/")[2];
      const deleted = await collection.deleteOne({ _id: ObjectId(id) });
      if (deleted.deletedCount === 0) {
        res.writeHead(404, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Detail not found" }));
        return true;
      }
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ message: "Detail deleted successfully" }));
      return true;
    }

  } catch (err) {
    console.error("Recommendation Detail Route Error:", err);
    if (!res.headersSent) {
      res.writeHead(500, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "Internal Server Error" }));
    }
    return true;
  }

  return false; // Not handled
}

module.exports = recommendationDetailRoutes;
