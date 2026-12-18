import { Link } from "react-router-dom";
import { useSiteContent } from "@/context/SiteContentContext";
import { useAdminAuth } from "@/context/AdminAuthContext";
import { InlineEditableText } from "@/components/admin/inline/InlineEditableText";

export const Footer = () => {
  const { content, updateSection } = useSiteContent();
  const { isAuthenticated, editMode, setEditMode } = useAdminAuth();
  const footer = content.footer;
  const { brandName, copyrightText, tagline } = footer;

  return (
    <footer className="py-8 bg-card border-t border-border relative z-20">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-xl font-bold text-primary">
            <InlineEditableText
              value={brandName}
              label="Edit Footer Brand Name"
              onSave={(next) =>
                updateSection("footer", { ...footer, brandName: next })
              }
            />
          </div>
          <p className="text-sm text-muted-foreground text-center">
            © {new Date().getFullYear()}{" "}
            <InlineEditableText
              value={copyrightText}
              label="Edit Copyright Text"
              onSave={(next) =>
                updateSection("footer", { ...footer, copyrightText: next })
              }
            />
          </p>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <InlineEditableText
              value={tagline}
              label="Edit Footer Tagline"
              onSave={(next) =>
                updateSection("footer", { ...footer, tagline: next })
              }
            />
            {isAuthenticated ? (
              <button
                type="button"
                onClick={() => setEditMode(!editMode)}
                className="text-xs text-primary hover:underline"
              >
                {editMode ? "Editing" : "Edit Site"}
              </button>
            ) : (
              <Link
                to="/admin"
                className="text-xs text-muted-foreground/60 hover:text-primary transition-colors"
              >
                Admin
              </Link>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
};
