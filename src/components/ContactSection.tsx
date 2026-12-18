import { useState } from "react";
import { Mail, Phone, MapPin, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useSiteContent } from "@/context/SiteContentContext";
import { useAdminAuth } from "@/context/AdminAuthContext";
import { getSocialIcon } from "@/lib/iconRegistry";
import { InlineEditableText } from "@/components/admin/inline/InlineEditableText";
import {
  InlineAddButton,
  InlineItemControls,
  InlinePopoverEditor,
} from "@/components/admin/inline/InlineItemControls";
import {
  IconSelectField,
  ItemListToolbar,
  moveItem,
  uid,
} from "@/components/admin/editors/FieldHelpers";

export const ContactSection = () => {
  const { toast } = useToast();
  const { content, updateSection } = useSiteContent();
  const { editMode } = useAdminAuth();
  const contact = content.contact;

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    trainingType: "",
    message: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    await new Promise((resolve) => setTimeout(resolve, 1000));

    toast({
      title: "Message Sent!",
      description: "Thank you for reaching out. I'll get back to you soon.",
    });

    setFormData({
      name: "",
      email: "",
      phone: "",
      trainingType: "",
      message: "",
    });
    setIsSubmitting(false);
  };

  return (
    <section id="contact" className="scroll-mt-16 py-[clamp(3.5rem,8dvh,7rem)] bg-background relative z-20">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-3xl mx-auto mb-[clamp(2rem,5dvh,4rem)] animate-fade-in">
          <p className="text-primary font-semibold tracking-wider uppercase text-sm mb-2">
            <InlineEditableText
              value={contact.eyebrow}
              label="Edit Contact Eyebrow"
              onSave={(eyebrow) =>
                updateSection("contact", { ...contact, eyebrow })
              }
            />
          </p>
          <h2 className="text-[clamp(1.85rem,3.6vw,3rem)] font-bold text-foreground mb-4">
            <InlineEditableText
              value={contact.title}
              label="Edit Contact Title"
              onSave={(title) =>
                updateSection("contact", { ...contact, title })
              }
            />
          </h2>
          <p className="text-muted-foreground text-lg">
            <InlineEditableText
              value={contact.description}
              multiline
              label="Edit Contact Description"
              onSave={(description) =>
                updateSection("contact", { ...contact, description })
              }
            />
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-[clamp(2rem,4vw,4rem)] max-w-6xl mx-auto">
          {/* Contact Info */}
          <div className="space-y-8 animate-fade-in">
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Mail className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-1">Email</h3>
                  <p className="text-muted-foreground">
                    <InlineEditableText
                      value={contact.email}
                      label="Edit Email"
                      onSave={(email) =>
                        updateSection("contact", { ...contact, email })
                      }
                    />
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Phone className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-1">Phone</h3>
                  <p className="text-muted-foreground">
                    <InlineEditableText
                      value={contact.phone}
                      label="Edit Phone"
                      onSave={(phone) =>
                        updateSection("contact", { ...contact, phone })
                      }
                    />
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-1">Location</h3>
                  <p className="text-muted-foreground">
                    <InlineEditableText
                      value={contact.location}
                      label="Edit Location"
                      onSave={(location) =>
                        updateSection("contact", { ...contact, location })
                      }
                    />
                  </p>
                </div>
              </div>
            </div>

            {/* Social Links */}
            <div className="pt-6 border-t border-border">
              <h3 className="font-semibold text-foreground mb-4">
                <InlineEditableText
                  value={contact.socialHeading}
                  label="Edit Social Heading"
                  onSave={(socialHeading) =>
                    updateSection("contact", { ...contact, socialHeading })
                  }
                />
              </h3>
              <div className="flex flex-wrap items-center gap-4">
                {contact.socialLinks.map((social, idx) => {
                  const IconComponent = getSocialIcon(social.icon);
                  return (
                    <div key={social.id} className="relative">
                      <a
                        href={social.href}
                        target={social.href.startsWith("http") ? "_blank" : undefined}
                        rel={
                          social.href.startsWith("http")
                            ? "noopener noreferrer"
                            : undefined
                        }
                        className="w-12 h-12 rounded-xl bg-card border border-border flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary transition-colors"
                        aria-label={social.label}
                      >
                        <IconComponent className="w-5 h-5" />
                      </a>
                      {editMode && (
                        <InlineItemControls
                          index={idx}
                          total={contact.socialLinks.length}
                          className="absolute -top-3 -right-3 z-20 scale-75"
                          editTitle="Edit Social Link"
                          onMovePrev={() =>
                            updateSection("contact", {
                              ...contact,
                              socialLinks: moveItem(contact.socialLinks, idx, -1),
                            })
                          }
                          onMoveNext={() =>
                            updateSection("contact", {
                              ...contact,
                              socialLinks: moveItem(contact.socialLinks, idx, 1),
                            })
                          }
                          onDelete={() =>
                            updateSection("contact", {
                              ...contact,
                              socialLinks: contact.socialLinks.filter(
                                (_, i) => i !== idx,
                              ),
                            })
                          }
                          renderEditContent={(close) => (
                            <div className="space-y-3">
                              <IconSelectField
                                variant="social"
                                value={social.icon}
                                onChange={(icon) =>
                                  updateSection("contact", {
                                    ...contact,
                                    socialLinks: contact.socialLinks.map((s, i) =>
                                      i === idx ? { ...s, icon } : s,
                                    ),
                                  })
                                }
                              />
                              <div className="space-y-1">
                                <Label className="text-xs">Label</Label>
                                <Input
                                  value={social.label}
                                  onChange={(e) =>
                                    updateSection("contact", {
                                      ...contact,
                                      socialLinks: contact.socialLinks.map((s, i) =>
                                        i === idx
                                          ? { ...s, label: e.target.value }
                                          : s,
                                      ),
                                    })
                                  }
                                />
                              </div>
                              <div className="space-y-1">
                                <Label className="text-xs">URL</Label>
                                <Input
                                  value={social.href}
                                  onChange={(e) =>
                                    updateSection("contact", {
                                      ...contact,
                                      socialLinks: contact.socialLinks.map((s, i) =>
                                        i === idx
                                          ? { ...s, href: e.target.value }
                                          : s,
                                      ),
                                    })
                                  }
                                />
                              </div>
                              <Button
                                type="button"
                                size="sm"
                                className="w-full"
                                onClick={close}
                              >
                                Done
                              </Button>
                            </div>
                          )}
                        />
                      )}
                    </div>
                  );
                })}
                {editMode && (
                  <InlineAddButton
                    label="Social"
                    onClick={() =>
                      updateSection("contact", {
                        ...contact,
                        socialLinks: [
                          ...contact.socialLinks,
                          {
                            id: uid("soc"),
                            icon: "Globe",
                            href: "https://",
                            label: "Website",
                          },
                        ],
                      })
                    }
                  />
                )}
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <form onSubmit={handleSubmit} className="space-y-6 animate-fade-in">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label htmlFor="name" className="text-sm font-medium text-foreground">
                  Name
                </label>
                <Input
                  id="name"
                  placeholder="Your name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  className="bg-card border-border"
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="email" className="text-sm font-medium text-foreground">
                  Email
                </label>
                <Input
                  id="email"
                  type="email"
                  placeholder="your@email.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                  className="bg-card border-border"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label htmlFor="phone" className="text-sm font-medium text-foreground">
                  Phone
                </label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="(555) 123-4567"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="bg-card border-border"
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="trainingType"
                    className="text-sm font-medium text-foreground"
                  >
                    Training Type
                  </label>
                  {editMode && (
                    <InlinePopoverEditor
                      title="Training Type Options"
                      triggerLabel="Edit Options"
                    >
                      {(close) => (
                        <div className="space-y-3">
                          <div className="flex justify-end">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="h-7 text-xs"
                              onClick={() =>
                                updateSection("contact", {
                                  ...contact,
                                  trainingTypes: [
                                    ...contact.trainingTypes,
                                    {
                                      id: uid("tt"),
                                      value: `option-${Date.now()}`,
                                      label: "New Option",
                                    },
                                  ],
                                })
                              }
                            >
                              <Plus className="w-3 h-3 mr-1" /> Add Option
                            </Button>
                          </div>
                          <div className="space-y-2">
                            {contact.trainingTypes.map((opt, oIdx) => (
                              <div key={opt.id} className="flex items-center gap-1.5">
                                <Input
                                  value={opt.label}
                                  className="h-8 text-xs"
                                  onChange={(e) =>
                                    updateSection("contact", {
                                      ...contact,
                                      trainingTypes: contact.trainingTypes.map(
                                        (o, i) =>
                                          i === oIdx
                                            ? { ...o, label: e.target.value }
                                            : o,
                                      ),
                                    })
                                  }
                                />
                                <ItemListToolbar
                                  index={oIdx}
                                  total={contact.trainingTypes.length}
                                  onMoveUp={() =>
                                    updateSection("contact", {
                                      ...contact,
                                      trainingTypes: moveItem(
                                        contact.trainingTypes,
                                        oIdx,
                                        -1,
                                      ),
                                    })
                                  }
                                  onMoveDown={() =>
                                    updateSection("contact", {
                                      ...contact,
                                      trainingTypes: moveItem(
                                        contact.trainingTypes,
                                        oIdx,
                                        1,
                                      ),
                                    })
                                  }
                                  onDelete={() =>
                                    updateSection("contact", {
                                      ...contact,
                                      trainingTypes: contact.trainingTypes.filter(
                                        (_, i) => i !== oIdx,
                                      ),
                                    })
                                  }
                                />
                              </div>
                            ))}
                          </div>
                          <Button
                            type="button"
                            size="sm"
                            className="w-full"
                            onClick={close}
                          >
                            Done
                          </Button>
                        </div>
                      )}
                    </InlinePopoverEditor>
                  )}
                </div>
                <Select
                  value={formData.trainingType}
                  onValueChange={(value) =>
                    setFormData({ ...formData, trainingType: value })
                  }
                >
                  <SelectTrigger className="bg-card border-border">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {contact.trainingTypes.map((opt) => (
                      <SelectItem key={opt.id} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="message"
                className="text-sm font-medium text-foreground"
              >
                Message
              </label>
              <Textarea
                id="message"
                placeholder="Tell me about your goals and what you're looking for..."
                rows={5}
                value={formData.message}
                onChange={(e) =>
                  setFormData({ ...formData, message: e.target.value })
                }
                required
                className="bg-card border-border resize-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="submit"
                size="lg"
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Sending..." : contact.submitButtonLabel}
              </Button>
              {editMode && (
                <InlineEditableText
                  value={contact.submitButtonLabel}
                  label="Edit Submit Button Label"
                  onSave={(submitButtonLabel) =>
                    updateSection("contact", { ...contact, submitButtonLabel })
                  }
                >
                  <span className="sr-only">Edit Button</span>
                </InlineEditableText>
              )}
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};
