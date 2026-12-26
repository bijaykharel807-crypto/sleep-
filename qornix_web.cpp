#include <algorithm>
#include <cctype>
#include <cstdint>
#include <iostream>
#include <map>
#include <optional>
#include <sstream>
#include <string>
#include <string_view>
#include <vector>

/**
 * Qornix Web — Standalone C++20 companion demo.
 *
 * Models the framework features shown on the Qornix Web site:
 *  - Route registry (/, /backend-admin, /backend/schema-manager, /api/dynamic/..., OpenAPI)
 *  - Declarative schema validation, diff, migration plan, and SQL preview
 *  - In-memory Dynamic API CRUD handler + OpenAPI JSON output
 *
 * Compile and run (requires a C++20 compiler such as g++ 11+ or clang++ 14+):
 *   g++ -std=c++20 -O2 qornix_web.cpp -o qornix_web
 *   ./qornix_web
 *   ./qornix_web --demo
 */

namespace qornix {

struct ColumnSpec {
    std::string name;
    std::string sql_type;
    bool primary_key = false;
    bool auto_increment = false;
    bool nullable = true;
    std::string default_value;
};

struct TableSchema {
    std::string name;
    std::vector<ColumnSpec> columns;
};

struct RouteEntry {
    std::string path;
    std::string description;
};

struct ArticleRecord {
    std::int64_t id = 0;
    std::string title;
    bool published = false;
};

class SchemaEngine {
public:
    explicit SchemaEngine(std::vector<TableSchema> tables)
        : tables_(std::move(tables)) {}

    std::vector<std::string> validate() const {
        std::vector<std::string> errors;
        for (const auto& table : tables_) {
            if (table.name.empty()) {
                errors.push_back("Table name cannot be empty.");
                continue;
            }
            bool has_primary = false;
            for (const auto& col : table.columns) {
                if (col.name.empty() || col.sql_type.empty()) {
                    errors.push_back("Column in table '" + table.name + "' is missing name or type.");
                }
                if (col.primary_key) {
                    has_primary = true;
                }
            }
            if (!has_primary) {
                errors.push_back("Table '" + table.name + "' must define a primary key column.");
            }
        }
        return errors;
    }

    std::string diff_summary() const {
        std::ostringstream out;
        for (const auto& table : tables_) {
            out << "+ create table " << table.name << " (";
            for (std::size_t i = 0; i < table.columns.size(); ++i) {
                if (i > 0) out << ", ";
                out << table.columns[i].name;
            }
            out << ")\n";
        }
        out << "No destructive drops detected.";
        return out.str();
    }

    std::string plan_summary() const {
        std::ostringstream out;
        out << "Plan ID: plan_2026_001\n";
        std::size_t step = 1;
        for (const auto& table : tables_) {
            out << "  step " << step++ << ": CREATE TABLE " << table.name << "\n";
        }
        out << "  step " << step << ": REGISTER Dynamic API metadata\n";
        out << "  risk level: safe (additive)";
        return out.str();
    }

    std::string sql_preview() const {
        std::ostringstream out;
        for (const auto& table : tables_) {
            out << "CREATE TABLE " << table.name << " (\n";
            for (std::size_t i = 0; i < table.columns.size(); ++i) {
                const auto& col = table.columns[i];
                out << "  " << col.name << " " << col.sql_type;
                if (col.primary_key) out << " PRIMARY KEY";
                if (col.auto_increment) out << " AUTO_INCREMENT";
                if (!col.nullable && !col.primary_key) out << " NOT NULL";
                if (!col.default_value.empty()) out << " DEFAULT " << col.default_value;
                out << (i + 1 < table.columns.size() ? ",\n" : "\n");
            }
            out << ");\n";
        }
        return out.str();
    }

    std::string openapi_json() const {
        std::ostringstream out;
        out << "{\n"
            << "  \"openapi\": \"3.1.0\",\n"
            << "  \"info\": {\n"
            << "    \"title\": \"Qornix Dynamic API\",\n"
            << "    \"version\": \"1.0.0\"\n"
            << "  },\n"
            << "  \"paths\": {\n";
        for (std::size_t i = 0; i < tables_.size(); ++i) {
            const auto& name = tables_[i].name;
            out << "    \"/api/dynamic/" << name << "\": {\n"
                << "      \"get\": { \"summary\": \"List " << name << "\" },\n"
                << "      \"post\": { \"summary\": \"Create " << name << " record\" }\n"
                << "    }" << (i + 1 < tables_.size() ? ",\n" : "\n");
        }
        out << "  }\n"
            << "}";
        return out.str();
    }

private:
    std::vector<TableSchema> tables_;
};

class DynamicApiStore {
public:
    DynamicApiStore() {
        create("Schema-First APIs in C++20", true);
        create("Serving React SPA from Qornix", true);
    }

    ArticleRecord create(std::string title, bool published) {
        ArticleRecord rec{next_id_++, std::move(title), published};
        articles_.push_back(rec);
        return rec;
    }

    bool remove(std::int64_t id) {
        const auto it = std::remove_if(
            articles_.begin(),
            articles_.end(),
            [id](const ArticleRecord& a) { return a.id == id; });
        if (it == articles_.end()) {
            return false;
        }
        articles_.erase(it, articles_.end());
        return true;
    }

    std::string list_json() const {
        std::ostringstream out;
        out << "{\n"
            << "  \"table\": \"articles\",\n"
            << "  \"total\": " << articles_.size() << ",\n"
            << "  \"items\": [\n";
        for (std::size_t i = 0; i < articles_.size(); ++i) {
            const auto& a = articles_[i];
            out << "    { \"id\": " << a.id
                << ", \"title\": \"" << escape_json(a.title)
                << "\", \"published\": " << (a.published ? "true" : "false") << " }"
                << (i + 1 < articles_.size() ? ",\n" : "\n");
        }
        out << "  ]\n"
            << "}";
        return out.str();
    }

private:
    static std::string escape_json(std::string_view input) {
        std::string escaped;
        escaped.reserve(input.size());
        for (char c : input) {
            if (c == '\\' || c == '"') {
                escaped.push_back('\\');
            }
            escaped.push_back(c);
        }
        return escaped;
    }

    std::int64_t next_id_ = 1;
    std::vector<ArticleRecord> articles_;
};

std::string trim(std::string_view s) {
    while (!s.empty() && std::isspace(static_cast<unsigned char>(s.front()))) {
        s.remove_prefix(1);
    }
    while (!s.empty() && std::isspace(static_cast<unsigned char>(s.back()))) {
        s.remove_suffix(1);
    }
    return std::string(s);
}

std::string to_lower(std::string s) {
    std::transform(s.begin(), s.end(), s.begin(), [](unsigned char c) {
        return static_cast<char>(std::tolower(c));
    });
    return s;
}

void print_routes(const std::vector<RouteEntry>& routes) {
    for (const auto& route : routes) {
        std::cout << "  " << route.path << " -> " << route.description << "\n";
    }
}

void run_demo(const std::vector<RouteEntry>& routes, const SchemaEngine& engine, const DynamicApiStore& store) {
    std::cout << "=== Qornix Web (C++20 Demo) ===\n\n";
    std::cout << "[Routes]\n";
    print_routes(routes);

    const auto errors = engine.validate();
    std::cout << "\n[Schema Validation]\n";
    if (errors.empty()) {
        std::cout << "  status: passed (0 errors)\n";
    } else {
        for (const auto& err : errors) {
            std::cout << "  error: " << err << "\n";
        }
    }

    std::cout << "\n[SQL Preview]\n" << engine.sql_preview();
    std::cout << "\n[GET /api/dynamic/articles]\n" << store.list_json() << "\n";
}

}  // namespace qornix

int main(int argc, char* argv[]) {
    const std::vector<qornix::RouteEntry> routes = {
        {"/", "SPA or landing page"},
        {"/backend-admin", "developer dashboard"},
        {"/backend/schema-manager", "schema workflow"},
        {"/backend/query-builder", "visual queries"},
        {"/api/dynamic/*", "CRUD/query API"},
        {"/api/dynamic/openapi.json", "OpenAPI"},
        {"demo.qornix.org", "live demo"},
    };

    const qornix::SchemaEngine schema({
        qornix::TableSchema{
            "articles",
            {
                {"id", "BIGINT", true, true, false, ""},
                {"title", "VARCHAR(180)", false, false, false, ""},
                {"published", "BOOLEAN", false, false, false, "FALSE"},
            }},
    });

    qornix::DynamicApiStore store;

    if (argc > 1 && std::string_view(argv[1]) == "--demo") {
        qornix::run_demo(routes, schema, store);
        return 0;
    }

    std::cout << "=== Qornix Web (C++20 CLI) ===\n"
              << "Commands: routes | validate | diff | plan | sql | openapi | list | add <title> | delete <id> | exit\n";

    std::string line;
    while (true) {
        std::cout << "\nqornix> " << std::flush;
        if (!std::getline(std::cin, line)) {
            break;
        }
        line = qornix::trim(line);
        if (line.empty()) {
            continue;
        }

        const auto space_pos = line.find(' ');
        const std::string cmd = qornix::to_lower(space_pos == std::string::npos ? line : line.substr(0, space_pos));
        const std::string arg = space_pos == std::string::npos ? "" : qornix::trim(line.substr(space_pos + 1));

        if (cmd == "routes") {
            qornix::print_routes(routes);
        } else if (cmd == "validate") {
            const auto errors = schema.validate();
            if (errors.empty()) {
                std::cout << "Schema validation passed (0 errors).\n";
            } else {
                for (const auto& err : errors) {
                    std::cout << "Error: " << err << "\n";
                }
            }
        } else if (cmd == "diff") {
            std::cout << schema.diff_summary() << "\n";
        } else if (cmd == "plan") {
            std::cout << schema.plan_summary() << "\n";
        } else if (cmd == "sql") {
            std::cout << schema.sql_preview();
        } else if (cmd == "openapi") {
            std::cout << schema.openapi_json() << "\n";
        } else if (cmd == "list") {
            std::cout << store.list_json() << "\n";
        } else if (cmd == "add") {
            if (arg.empty()) {
                std::cout << "Usage: add <title>\n";
            } else {
                const auto created = store.create(arg, true);
                std::cout << "Created article id=" << created.id << " title=\"" << created.title << "\"\n";
            }
        } else if (cmd == "delete") {
            if (arg.empty()) {
                std::cout << "Usage: delete <id>\n";
            } else {
                try {
                    const std::int64_t id = std::stoll(arg);
                    std::cout << (store.remove(id) ? "Deleted article.\n" : "Article not found.\n");
                } catch (...) {
                    std::cout << "Invalid numeric id: " << arg << "\n";
                }
            }
        } else if (cmd == "exit" || cmd == "quit") {
            std::cout << "Goodbye!\n";
            break;
        } else {
            std::cout << "Unknown command. Try: routes, validate, diff, plan, sql, openapi, list, add, delete, exit\n";
        }
    }

    return 0;
}
