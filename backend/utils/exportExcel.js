import ExcelJS from "exceljs";

/**
 * Streams a formatted .xlsx workbook of election results directly to the HTTP response.
 */
export const generateResultsExcel = async (res, election, groupedResults, totalVotes) => {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "College Online Voting System";
  workbook.created = new Date();

  const summarySheet = workbook.addWorksheet("Summary");
  summarySheet.columns = [
    { header: "Field", key: "field", width: 30 },
    { header: "Value", key: "value", width: 50 },
  ];
  summarySheet.addRows([
    { field: "Election Title", value: election.title },
    { field: "Description", value: election.description },
    { field: "Start Date", value: new Date(election.startDate).toLocaleString() },
    { field: "End Date", value: new Date(election.endDate).toLocaleString() },
    { field: "Total Votes Cast", value: totalVotes },
    { field: "Generated On", value: new Date().toLocaleString() },
  ]);
  summarySheet.getRow(1).font = { bold: true };

  Object.entries(groupedResults).forEach(([position, candidates]) => {
    const sheet = workbook.addWorksheet(position.substring(0, 31));
    sheet.columns = [
      { header: "Rank", key: "rank", width: 8 },
      { header: "Candidate Name", key: "name", width: 25 },
      { header: "Department", key: "department", width: 20 },
      { header: "Year/Semester", key: "yearSemester", width: 15 },
      { header: "Votes", key: "voteCount", width: 10 },
      { header: "Result", key: "result", width: 12 },
    ];
    sheet.getRow(1).font = { bold: true };
    sheet.getRow(1).fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF4F46E5" },
    };
    sheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };

    const sorted = [...candidates].sort((a, b) => b.voteCount - a.voteCount);
    sorted.forEach((c, idx) => {
      sheet.addRow({
        rank: idx + 1,
        name: c.name,
        department: c.department,
        yearSemester: c.yearSemester,
        voteCount: c.voteCount,
        result: idx === 0 ? "WINNER" : "",
      });
    });
  });

  res.setHeader(
    "Content-Type",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  );
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="${election.title.replace(/\s+/g, "_")}_Results.xlsx"`
  );

  await workbook.xlsx.write(res);
  res.end();
};
