import axios from "axios";

export const getSalaryFromAPI = async (req, res) => {
  try {
    const { job_title, location, years_of_experience } = req.query;

    const response = await axios.get(
      "https://api.openwebninja.com/job-salary-data/job-salary",
      {
        headers: {
          "x-api-key": process.env.OWN_API_KEY,
        },
        params: {
          job_title,
          location,
          location_type: "CITY",
          years_of_experience,
        },
      }
    );

    res.json(response.data);
  } catch (error) {
    console.error("API Error → ", error.response?.data || error.message);
    res.status(500).json({ error: "Unable to fetch salary data" });
  }
};
