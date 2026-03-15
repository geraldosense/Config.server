import java.sql.*;
import java.util.ArrayList;
import java.util.List;

/**
 * Classe responsável pela conexão e operações com banco de dados SQLite.
 * Equivalente ao sistema C++ do repositório original.
 * 
 * @author Sistema de Notas Escolares
 * @version 2.0
 */
public class BancoDadosSQLite {
    
    private static final String DB_URL = "jdbc:sqlite:notas_escolares.db";
    private static BancoDadosSQLite instancia;
    private Connection conexao;
    
    /**
     * Construtor privado (Singleton).
     */
    private BancoDadosSQLite() {
        conectar();
        criarTabelas();
    }
    
    /**
     * Obtém a instância única do banco de dados (Singleton).
     * 
     * @return Instância do banco de dados
     */
    public static BancoDadosSQLite getInstancia() {
        if (instancia == null) {
            instancia = new BancoDadosSQLite();
        }
        return instancia;
    }
    
    /**
     * Conecta ao banco de dados SQLite.
     */
    private void conectar() {
        try {
            // Carrega o driver JDBC do SQLite
            Class.forName("org.sqlite.JDBC");
            conexao = DriverManager.getConnection(DB_URL);
            System.out.println("✅ Conexão com banco de dados estabelecida!");
        } catch (ClassNotFoundException e) {
            System.err.println("❌ Driver SQLite não encontrado!");
            System.err.println("💡 Adicione o JAR sqlite-jdbc ao projeto.");
            System.err.println("💡 Download: https://github.com/xerial/sqlite-jdbc");
        } catch (SQLException e) {
            System.err.println("❌ Erro ao conectar ao banco: " + e.getMessage());
        }
    }
    
    /**
     * Cria as tabelas necessárias se não existirem.
     */
    private void criarTabelas() {
        String sqlAlunos = """
            CREATE TABLE IF NOT EXISTS alunos (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                nome TEXT NOT NULL,
                matricula TEXT UNIQUE NOT NULL,
                curso TEXT NOT NULL,
                data_registro TEXT DEFAULT CURRENT_TIMESTAMP
            )
            """;
        
        String sqlNotas = """
            CREATE TABLE IF NOT EXISTS notas (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                matricula_aluno TEXT NOT NULL,
                disciplina TEXT NOT NULL,
                valor_nota REAL NOT NULL CHECK(valor_nota >= 0 AND valor_nota <= 20),
                periodo TEXT NOT NULL,
                data_registro TEXT DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (matricula_aluno) REFERENCES alunos(matricula)
            )
            """;
        
        try {
            Statement stmt = conexao.createStatement();
            stmt.execute(sqlAlunos);
            stmt.execute(sqlNotas);
            stmt.execute("CREATE INDEX IF NOT EXISTS idx_matricula ON alunos(matricula)");
            stmt.execute("CREATE INDEX IF NOT EXISTS idx_matricula_notas ON notas(matricula_aluno)");
            System.out.println("✅ Tabelas criadas/verificadas com sucesso!");
        } catch (SQLException e) {
            System.err.println("❌ Erro ao criar tabelas: " + e.getMessage());
        }
    }
    
    /**
     * Obtém a conexão com o banco de dados.
     * 
     * @return Connection ativa
     */
    public Connection getConexao() {
        return conexao;
    }
    
    /**
     * Fecha a conexão com o banco de dados.
     */
    public void fecharConexao() {
        try {
            if (conexao != null && !conexao.isClosed()) {
                conexao.close();
                System.out.println("✅ Conexão fechada!");
            }
        } catch (SQLException e) {
            System.err.println("❌ Erro ao fechar conexão: " + e.getMessage());
        }
    }
    
    /**
     * Verifica se a conexão está ativa.
     * 
     * @return true se conectado, false caso contrário
     */
    public boolean estaConectado() {
        try {
            return conexao != null && !conexao.isClosed();
        } catch (SQLException e) {
            return false;
        }
    }
}

