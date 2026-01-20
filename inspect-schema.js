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
            const columns = await AppDataSource.query("DESCRIBE pegawai_aktif");
            console.log("Columns:", columns);
        } catch (e) {
            console.error("Error describing table:", e.message);
        }
        process.exit(0);
    })
    .catch((err) => {
        console.error("Connection failed:", err.message);
        process.exit(1);
    });
