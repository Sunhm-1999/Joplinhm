import * as React from 'react';
import styled from 'styled-components';

const Root = styled.h1<{ justifyContent?: string }>`
	display: flex;
	justify-content: ${props => props.justifyContent ? props.justifyContent : 'center'};
	font-family: var(--joplins-font-title);
	font-size: var(--joplins-type-title);
	line-height: var(--joplins-line-tight);
	letter-spacing: var(--joplins-title-letter-spacing);
	color: ${props => props.theme.color};
	font-weight: var(--joplins-title-weight);
	margin-bottom: 1em;
`;

const Title = styled.span<{ justifyContent?: string }>`
	text-align: ${props => props.justifyContent === 'center' ? 'center' : 'start'};
`;


interface Props {
	title: string;
	justifyContent?: string;
}

export default function DialogTitle(props: Props) {
	return (
		<Root justifyContent={props.justifyContent}>
			<Title justifyContent={props.justifyContent}>{props.title}</Title>
		</Root>
	);
}
