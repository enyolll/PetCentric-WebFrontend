export const OrderStatus = {
    New: 1,
    Failed: 2,
    ConfirmedByOperator: 3,
    CancelledByPartner: 4,
    RejectedByPartner: 5,
    AcceptedByPartner: 6,
    Shipping: 7,
    Delivered: 8,
    Completed: 9,
}

export function getColorClass(status = 0){
    if(!status) return

    switch(status){
        case OrderStatus.New: return 'text-blue-600'
        case OrderStatus.Failed: return 'text-red-500'
        case OrderStatus.ConfirmedByOperator: return 'text-blue-600' 
        case OrderStatus.CancelledByPartner: return 'text-red-500'
        case OrderStatus.RejectedByPartner: return 'text-red-500'
        case OrderStatus.AcceptedByPartner: return 'text-blue-600'
        case OrderStatus.Shipping: return 'text-blue-600'
        case OrderStatus.Delivered: return 'text-blue-600'
        case OrderStatus.Completed: return 'text-green-500'
    }
}