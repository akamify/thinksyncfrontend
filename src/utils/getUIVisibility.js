

export function getUIVisibility(spaceType, role) {
  const isPrivate = spaceType === "private_office";
  const isEmployee = role === "employee";

  return {
    resources: !isPrivate || isEmployee,
    calendar: !isPrivate || isEmployee,
    booking: !isPrivate || isEmployee,
    shop: !isPrivate || isEmployee,
    pricing: !isPrivate, // important
    offers: !isPrivate,
  };
}