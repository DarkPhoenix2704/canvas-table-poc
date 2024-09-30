export enum UITypes {
    Checkbox = 'checkbox',
    SingleSelect = 'single-select',
    SingleLineText = 'single-line-text',
    LongText = 'long-text',
    Number = 'number',
    MultiSelect = 'multi-select',
    Date = 'date',
    DateTime = 'date-time',
    Time = 'time',
    Year = 'year',
    Attachment = 'attachment',
    Currency = 'currency',
    Percentage = 'percentage',
    Rating = 'rating',
    QRCode = 'qr-code',
    Barcode = 'barcode',
    Rollup = 'rollup',
    Formula = 'formula',
    Lookup = 'lookup',
    User = 'user',
    Email = 'email',
    Phone = 'phone',
    URL = 'url',
    CreatedAt = 'created-at',
    UpdatedAt = 'updated-at',
    CreatedBy = 'created-by',
    UpdatedBy = 'updated-by',
    Json = 'json',
    Button = 'button',
}

export interface Column {
    order: number;
    title: string;
    type: UITypes;
}
