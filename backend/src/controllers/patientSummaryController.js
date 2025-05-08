import Visits from "../models/VisitSchema.js";


// get patients registered in a specific dates
export const getStatsByDate = async (req, res) => {

     try{
            const { startDate, endDate } = req.query;

            if (!startDate || !endDate) {
                return res.status(400).json({ message: "Please provide both start and end dates" });
            }

          const parseDate = (dateStr, isEnd = false) => {
            const [day, month, year] = dateStr.split("-").map(Number);
            if (isEnd) {
                return new Date(year, month - 1, day, 23, 59, 59, 999); // End of day
            }
            return new Date(year, month - 1, day, 0, 0, 0, 0); // Start of day
            };

            const start = parseDate(startDate);
            const end = parseDate(endDate, true);

            const visits = await Visits.find({
                createdAt: {
                    $gte: start,
                    $lt: end,
                },
            })

            if(visits.length === 0){
                return res.status(204).json({ message: "No visits found for the specified dates" });
            }

            const newCases = []
            const oldCases = []

         for (const visit of visits) {
            const caseData = {
                patientId: visit.patientId,
                visitId: visit._id,
                visitType: visit.visitType,
                date: visit.createdAt,
            };
        
        if (visit.visitType === "Registration") {
                newCases.push(caseData);
            } else {
                oldCases.push(caseData);
            }
        }

            res.status(200).json({
                success: true,
                totalVisits: visits.length,
                newCases: {
                    total: newCases.length,
                    data: newCases
                },
                oldCases: {
                    total: oldCases.length,
                    data: oldCases
                }
            });
        
        } catch (error) {
            res.status(500).json({"Internal Server Error": error.message});
        }
}

// ger monthly visits stats for a year

export const getStatsByYear = async (req, res) => {
    try {
        const { year } = req.query;

        if (!year) {
            return res.status(400).json({ message: "Please provide the year" });
        }

       const results = [];

        for (let month = 0; month < 12; month++) {
            const start = new Date(year, month, 1);
            const end = new Date(year, month + 1, 0, 23, 59, 59, 999); // last day of the month

            const visits = await Visits.find({
                createdAt: { $gte: start, $lte: end }
            }).select("visitType");

            const totalCases = visits.length;
            const newCases = visits.filter(v => v.visitType === "Registration").length;
            const oldCases = totalCases - newCases;

            results.push({
                month: start.toLocaleString("default", { month: "long" }),
                totalCases,
                newCases,
                oldCases
            });
        }

        res.status(200).json({
            success: true,
            year,
            monthlyStats: results
        });
        
    }catch (error) {
        res.status(500).json({success: false,"Internal Server Error": error.message});
    }
}
