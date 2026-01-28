import React from 'react';
import { Text, TextProps, StyleSheet } from 'react-native';
import { theme } from '../constants/theme';

interface TypographyProps extends TextProps {
    variant?: 'header' | 'subHeader' | 'body' | 'caption';
    color?: string;
    align?: 'left' | 'center' | 'right';
    bold?: boolean;
}

export const Typography: React.FC<TypographyProps> = ({
    children,
    variant = 'body',
    color,
    align,
    bold,
    style,
    ...props
}) => {
    const textStyle = [
        styles[variant as keyof typeof styles],
        color && { color },
        align && { textAlign: align },
        bold && { fontWeight: 'bold' as const },
        style,
    ];

    return (
        <Text style={textStyle} {...props}>
            {children}
        </Text>
    );
};

const styles = StyleSheet.create({
    header: theme.typography.header as any,
    subHeader: theme.typography.subHeader as any,
    body: theme.typography.body as any,
    caption: theme.typography.caption as any,
});
