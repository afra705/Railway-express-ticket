import { getPaymentsCollection } from "./payment.model.ts"

const loadAllPayments = async () => {
  return getPaymentsCollection().find().toArray()
}

export default {
  loadAllPayments,
}
