import PDFDocument from "pdfkit";

/**
 * Streams a formatted PDF of election results directly to the HTTP response.
 * groupedResults: { [position]: [{ name, department, voteCount, ... }] }
 */
export const generateResultsPDF = (res, election, groupedResults, totalVotes) => {
  const doc = new PDFDocument({ margin: 50 });

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="${election.title.replace(/\s+/g, "_")}_Results.pdf"`
  );

  doc.pipe(res);

  // Header
  doc.fontSize(20).fillColor("#1E293B").text("College Online Voting System", { align: "center" });
  doc.moveDown(0.3);
  doc.fontSize(16).fillColor("#4F46E5").text(`${election.title} — Final Results`, { align: "center" });
  doc.moveDown(0.3);
  doc.fontSize(10).fillColor("#64748B").text(
    `Generated on ${new Date().toLocaleString()}`,
    { align: "center" }
  );
  doc.moveDown(1);
  doc.fontSize(11).fillColor("#000").text(`Total Votes Cast: ${totalVotes}`);
  doc.moveDown(1);

  Object.entries(groupedResults).forEach(([position, candidates]) => {
    doc.fontSize(14).fillColor("#1E293B").text(position, { underline: true });
    doc.moveDown(0.3);

    const sorted = [...candidates].sort((a, b) => b.voteCount - a.voteCount);
    sorted.forEach((c, idx) => {
      const winnerTag = idx === 0 ? "  🏆 WINNER" : "";
      doc
        .fontSize(11)
        .fillColor("#000")
        .text(`${idx + 1}. ${c.name} (${c.department}) — ${c.voteCount} votes${winnerTag}`);
    });
    doc.moveDown(1);
  });

  doc.end();
};
