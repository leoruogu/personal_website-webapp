export function mapProjectToProductItem(p: any) {
  return {
    company: p.name ?? "",
    role: p.status ? (p.status[0].toUpperCase() + p.status.slice(1)) : "",
    location: "",
    time: p.time ?? "",
    startDate: p.start_date ?? "",
    endDate: p.end_date ?? "Present",
    description: p.description ?? "",
    websiteUrl: p.website_url ?? "",
    logo: p.logo_url ?? "",
  };
}
