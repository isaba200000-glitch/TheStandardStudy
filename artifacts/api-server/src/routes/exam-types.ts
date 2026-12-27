import { Router, type IRouter } from "express";

const router: IRouter = Router();

const EXAM_TYPES = [
  { id: "gcse", name: "GCSE", category: "UK & International School", description: "General Certificate of Secondary Education (AQA, Pearson Edexcel, OCR)." },
  { id: "igcse", name: "IGCSE", category: "UK & International School", description: "Cambridge International (CAIE) and Pearson Edexcel International GCSE." },
  { id: "a-level", name: "A-Level", category: "UK & International School", description: "GCE Advanced Level qualifications for AQA, Edexcel, and Cambridge." },
  { id: "ial", name: "International A-Level (IAL)", category: "UK & International School", description: "Modular Cambridge International AS/A-Level and Pearson Edexcel IAL." },
  { id: "ib", name: "IB Diploma", category: "International", description: "International Baccalaureate Diploma Programme core subjects and exam preparation." },
  { id: "icse", name: "ICSE", category: "National Boards", description: "Indian Certificate of Secondary Education (CISCE) English-medium preparation." },
  { id: "ssc", name: "SSC (English Version)", category: "National Boards", description: "NCTB Secondary School Certificate structured CQ and MCQ revision." },
  { id: "hsc", name: "HSC (English Version)", category: "National Boards", description: "NCTB Higher Secondary Certificate structured CQ and MCQ revision." },
  { id: "ielts", name: "IELTS", category: "Global Admissions", description: "International English Language Testing System — Speaking, Writing, Reading & Listening." },
  { id: "sat", name: "Digital SAT", category: "Global Admissions", description: "Digital SAT Reading & Writing and Math adaptive module preparation." },
];

router.get("/exam-types", async (_req, res): Promise<void> => {
  res.json(EXAM_TYPES);
});

export default router;
