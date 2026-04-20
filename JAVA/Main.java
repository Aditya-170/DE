import java.sql.*;
import java.util.Scanner;

public class Main {

    // ✅ Correct config based on docker-compose
    static final String URL  = "jdbc:mysql://mysql:3306/checkdb";
    static final String USER = "root";
    static final String PASS = "root";

    public static void main(String[] args) throws Exception {

        Connection con = null;

        // 🔥 Retry logic (IMPORTANT for Docker)
        int retries = 10;
        while (retries > 0) {
            try {
                con = DriverManager.getConnection(URL, USER, PASS);
                System.out.println("✅ Connected to MySQL!");
                break;
            } catch (Exception e) {
                System.out.println("⏳ MySQL not ready, retrying in 3s...");
                Thread.sleep(3000);
                retries--;
            }
        }

        if (con == null) {
            System.out.println("❌ Could not connect to DB. Exiting...");
            return;
        }

        createTable(con);

        Scanner sc = new Scanner(System.in);
        while (true) {
            System.out.println("\n1. Insert\n2. View All\n3. Update\n4. Delete\n5. Exit");
            System.out.print("Choice: ");
            int choice = sc.nextInt();

            switch (choice) {
                case 1 -> insertRecord(con, sc);
                case 2 -> viewAll(con);
                case 3 -> updateRecord(con, sc);
                case 4 -> deleteRecord(con, sc);
                case 5 -> {
                    con.close();
                    System.out.println("Bye!");
                    return;
                }
                default -> System.out.println("Invalid choice.");
            }
        }
    }

    static void createTable(Connection con) throws SQLException {
        String sql = """
            CREATE TABLE IF NOT EXISTS students (
                id   INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                age  INT NOT NULL
            )
            """;
        con.createStatement().execute(sql);
        System.out.println("📦 Table ready.");
    }

    static void insertRecord(Connection con, Scanner sc) throws SQLException {
        sc.nextLine(); // flush
        System.out.print("Enter name: ");
        String name = sc.nextLine();
        System.out.print("Enter age: ");
        int age = sc.nextInt();

        String sql = "INSERT INTO students (name, age) VALUES (?, ?)";
        PreparedStatement ps = con.prepareStatement(sql);
        ps.setString(1, name);
        ps.setInt(2, age);
        ps.executeUpdate();

        System.out.println("✅ Inserted!");
    }

    static void viewAll(Connection con) throws SQLException {
        String sql = "SELECT * FROM students";
        ResultSet rs = con.createStatement().executeQuery(sql);

        System.out.println("\nID | Name | Age");
        System.out.println("---+------+----");

        while (rs.next()) {
            System.out.println(
                rs.getInt("id") + " | " +
                rs.getString("name") + " | " +
                rs.getInt("age")
            );
        }
    }

    static void updateRecord(Connection con, Scanner sc) throws SQLException {
        System.out.print("Enter ID to update: ");
        int id = sc.nextInt();
        sc.nextLine();

        System.out.print("New name: ");
        String name = sc.nextLine();

        String sql = "UPDATE students SET name = ? WHERE id = ?";
        PreparedStatement ps = con.prepareStatement(sql);
        ps.setString(1, name);
        ps.setInt(2, id);

        int rows = ps.executeUpdate();
        System.out.println(rows > 0 ? "✅ Updated!" : "❌ ID not found.");
    }

    static void deleteRecord(Connection con, Scanner sc) throws SQLException {
        System.out.print("Enter ID to delete: ");
        int id = sc.nextInt();

        String sql = "DELETE FROM students WHERE id = ?";
        PreparedStatement ps = con.prepareStatement(sql);
        ps.setInt(1, id);

        int rows = ps.executeUpdate();
        System.out.println(rows > 0 ? "✅ Deleted!" : "❌ ID not found.");
    }
}