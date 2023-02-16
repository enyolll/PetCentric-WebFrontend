export const OrderStatus = {
    New: 1,
    Failed: 2,
    ConfirmedByOperator: 3,
    CancelledByCustomer: 4,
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
        case OrderStatus.ConfirmedByOperator: return 'text-orange-500' 
        case OrderStatus.CancelledByCustomer: return 'text-red-500'
        case OrderStatus.RejectedByPartner: return 'text-red-500'
        case OrderStatus.AcceptedByPartner: return 'text-blue-600'
        case OrderStatus.Shipping: return 'text-blue-600'
        case OrderStatus.Delivered: return 'text-blue-600'
        case OrderStatus.Completed: return 'text-green-500'
    }
}

export function GetLabelForAdmin(status = 0){
    if(!status) return

    
    switch(status){
        case OrderStatus.New: return 'New Order'
        case OrderStatus.Failed: return 'Failed'
        case OrderStatus.ConfirmedByOperator: return 'Waiting Confirmation' 
        case OrderStatus.CancelledByCustomer: return 'Cancelled by Customer'
        case OrderStatus.RejectedByPartner: return 'Rejected by Shop'
        case OrderStatus.AcceptedByPartner: return 'Ready to Ship'
        case OrderStatus.Shipping: return 'On Delivery'
        case OrderStatus.Delivered: return 'Delivered'
        case OrderStatus.Completed: return 'Completed'
    }
}

export function GetLabelForPartner(status = 0){
    if(!status) return

    
    switch(status){
        case OrderStatus.New: return ''
        case OrderStatus.Failed: return 'Failed'
        case OrderStatus.ConfirmedByOperator: return 'New Order' 
        case OrderStatus.CancelledByCustomer: return 'Cancelled by Customer'
        case OrderStatus.RejectedByPartner: return 'Rejected by Shop'
        case OrderStatus.AcceptedByPartner: return 'Ready to Ship'
        case OrderStatus.Shipping: return 'On Delivery'
        case OrderStatus.Delivered: return 'Delivered'
        case OrderStatus.Completed: return 'Completed'
    }
}