const { ContactModel } = require("@jworkman-fs/asl");

const getAllContacts = (req, res) => {
  let contacts = [...ContactModel.index()];

  // Filtering using headers
 
  const filterBy = req.get("X-Filter-By");
  const filterOperator = req.get("X-Filter-Operator");
  const filterValue = req.get("X-Filter-Value");

  if (filterBy && filterOperator && filterValue) {
    contacts = contacts.filter((contact) => {
      const contactValue = contact[filterBy];

      if (contactValue === undefined) {
        return false;
      }

      switch (filterOperator.toLowerCase()) {
        case "eq":
          return String(contactValue) === String(filterValue);

        case "gt":
          return String(contactValue) > String(filterValue);

        case "gte":
          return String(contactValue) >= String(filterValue);

        case "lt":
          return String(contactValue) < String(filterValue);

        case "lte":
          return String(contactValue) <= String(filterValue);

        default:
          return true;
      }
    });
  }

  // Sorting using query data

  const sortField = req.query.sort;
  const direction = req.query.direction || "asc";

  if (sortField) {
    contacts.sort((a, b) => {
      const firstValue = String(a[sortField]).toLowerCase();
      const secondValue = String(b[sortField]).toLowerCase();

      if (firstValue < secondValue) {
        return direction === "asc" ? 1 : -1;
      }

      if (firstValue > secondValue) {
        return direction === "asc" ? -1 : 1;
      }

      return 0;
    });
  }

  // Pagination

  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;
  const startingIndex = (page - 1) * limit;

  contacts = contacts.slice(startingIndex, startingIndex + limit);

  res.status(200).json(contacts);
};

const getContactById = (req, res) => {
  const id = Number(req.params.id);
  const contact = ContactModel.show(id);

  if (!contact) {
    return res.status(404).json({
      message: "Contact not found",
    });
  }

  res.status(200).json(contact);
};

const createContact = (req, res) => {
  const contact = ContactModel.create(req.body);

  res.location(`/v1/contacts/${contact.id}`).status(303).json(contact);
};

const updateContact = (req, res) => {
  const id = Number(req.params.id);
  const existingContact = ContactModel.show(id);

  if (!existingContact) {
    return res.status(404).json({
      message: "Contact not found",
    });
  }

  const updatedContact = ContactModel.update(id, req.body);

  res.status(200).json(updatedContact);
};

const deleteContact = (req, res) => {
  const id = Number(req.params.id);
  const existingContact = ContactModel.show(id);

  if (!existingContact) {
    return res.status(404).json({
      message: "Contact not found",
    });
  }

  ContactModel.remove(id);

  res.status(204).send();
};

module.exports = {
  getAllContacts,
  getContactById,
  createContact,
  updateContact,
  deleteContact,
};
