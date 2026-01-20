const { DataSource } = require("typeorm");

const AppDataSource = new DataSource({
    type: "mysql",
    host: "localhost",
    port: 3306,
    username: "root",
    password: "",
    database: "master_pegawai",
    synchronize: false,
});

AppDataSource.initialize()
    .then(async () => {
        try {
            const rows = await AppDataSource.query("SELECT * FROM pegawai_aktif LIMIT 1");
            console.log("Sample Row:", rows[0]);
        } catch (e) {
            console.error("Error fetching sample:", e.message);
        }
        process.exit(0);
    })
    .catch((err) => {
        console.error("Connection failed:", err.message);
        process.exit(1);
    });
